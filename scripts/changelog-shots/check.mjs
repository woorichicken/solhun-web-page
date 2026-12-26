// Checks every content/changelog/<version>.json and its pictures. `pnpm build` runs it first, so a wrong file stops the build.
// Usage: node scripts/changelog-shots/check.mjs [<site root>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MAX_PICTURE_BYTES = 150 * 1024;
const OG_SIZE = { width: 1200, height: 630 };
const VERSION = /^\d+\.\d+\.\d+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// The page has these ids itself (app/changelog/[version]/page.tsx). Its contents list would lead to the wrong place.
const IDS_OF_THE_PAGE = ['screens', 'notes', 'improvements', 'fixes', 'patches'];

function webpSize(bytes) {
  if (bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = bytes.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
  if (kind === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function jpegSize(bytes) {
  if (bytes.readUInt16BE(0) !== 0xffd8) return null;
  for (let at = 2; at + 9 < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const marker = bytes[at + 1];
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
  }
  return null;
}

/** What is wrong with one release file, as a list of sentences. Empty when it is right. */
export function problemsOf(fileName, siteRoot = SITE_ROOT) {
  const problems = [];
  const say = (where, what) => problems.push(`${fileName} › ${where}: ${what}`);
  let release;
  try {
    release = JSON.parse(fs.readFileSync(path.join(siteRoot, 'content/changelog', fileName), 'utf8'));
  } catch (error) {
    return [`${fileName}: ${error.message}`];
  }

  const text = (where, value, pattern) => {
    if (typeof value !== 'string' || !value.trim()) say(where, 'is missing');
    else if (pattern && !pattern.test(value)) say(where, `«${value}» has a wrong form`);
  };
  const picture = (where, src, size, sizeOf) => {
    text(where, src);
    if (typeof src !== 'string') return;
    if (!src.startsWith(`/changelog/${release.version}/`)) return say(where, `«${src}» is not under /changelog/${release.version}/`);
    const file = path.join(siteRoot, 'public', src);
    if (!fs.existsSync(file)) return say(where, `no such picture: public${src}`);
    const bytes = fs.readFileSync(file);
    const real = sizeOf(bytes);
    if (!real) return say(where, `public${src} is not the right kind of picture`);
    if (real.width !== size.width || real.height !== size.height) say(where, `is written as ${size.width}x${size.height} but is ${real.width}x${real.height}`);
    if (bytes.length > MAX_PICTURE_BYTES) say(where, `${Math.round(bytes.length / 1024)}KB, more than ${MAX_PICTURE_BYTES / 1024}KB`);
  };
  const shot = (where, value) => {
    if (!value || typeof value !== 'object') return say(where, 'is missing');
    text(`${where}.alt`, value.alt);
    picture(where, value.src, value, webpSize);
    if (value.full === undefined) say(`${where}.full`, 'is missing (null when the picture is whole already)');
    if (value.full) picture(`${where}.full`, value.full.src, value.full, webpSize);
  };

  const area = (where, value) => {
    if (value === undefined) return say(where, 'is missing (null for none)');
    if (!value) return;
    const { left, top, width, height } = value;
    const inside = [left, top, width, height].every(Number.isFinite) && left >= 0 && top >= 0 && left + width <= 100 && top + height <= 100;
    if (!inside) say(where, 'is not inside the picture');
  };

  text('version', release.version, VERSION);
  text('previousVersion', release.previousVersion, VERSION);
  text('updatedAt', release.updatedAt, DATE);
  if (fileName !== `${release.version}.json`) say('version', `«${release.version}» is not the file's name`);
  picture('ogImage', release.ogImage, OG_SIZE, jpegSize);

  const changes = Array.isArray(release.changes) ? release.changes : [];
  if (changes.length === 0) say('changes', 'is empty; a release without pictures has no file');
  const ids = changes.map((change) => change.id);
  if (new Set(ids).size !== ids.length) say('changes', 'two items have the same id');
  for (const change of changes) {
    const where = `changes.${change.id}`;
    text(`${where}.id`, change.id, ID);
    if (IDS_OF_THE_PAGE.includes(change.id)) say(`${where}.id`, 'the page uses this id itself; choose another');
    text(`${where}.title`, change.title);
    text(`${where}.description`, change.description);
    shot(`${where}.after`, change.after);
    if (change.before === undefined) say(`${where}.before`, 'is missing (null for a new screen)');
    if (change.before) {
      shot(`${where}.before`, change.before);
      if (change.before.width !== change.after?.width || change.before.height !== change.after?.height) say(where, 'before and after have different sizes, so they cannot lie over each other');
    }
    area(`${where}.highlight`, change.highlight);
    area(`${where}.part`, change.part);
    if (Boolean(change.part) !== Boolean(change.after?.full)) say(`${where}.part`, 'and after.full go together: a cut-out has both, a whole picture has neither');
  }
  return problems;
}

export function checkAll(siteRoot = SITE_ROOT) {
  const files = fs.readdirSync(path.join(siteRoot, 'content/changelog')).filter((name) => name.endsWith('.json'));
  return { files, problems: files.flatMap((name) => problemsOf(name, siteRoot)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, problems } = checkAll(process.argv[2] ? path.resolve(process.argv[2]) : SITE_ROOT);
  for (const problem of problems) console.error(`✗ ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log(`changelog pictures: ${files.length} release(s) are right`);
}
