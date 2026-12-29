// What must not be in a public picture: names, folders and addresses of this Mac and its owner. No list of them is kept here:
// they are read from this Mac when the pictures are taken, and never printed.
// Usage: node scripts/changelog-shots/private.mjs <version>   reads the words out of that release's pictures (tesseract) and its texts
import { execFile, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(HERE, '..', '..');
const APP_CONFIG = path.join(os.homedir(), 'Library/Application Support/CLI Manager/config.json');
const BOTS_FOLDER = path.join(os.homedir(), '.climanager/bots');
// The made-up projects themselves. A real name that is also in here says nothing about its owner («shell», «Main»).
const MADE_UP_SOURCES = [path.join(HERE, '../app-screenshots/lib.mjs'), path.join(HERE, 'demo.mjs')];
const SHORTEST_NAME = 5;
// A name that is one plain English word tells nothing either. The system's word list is from 1934.
const WORD_LIST = '/usr/share/dict/words';
const NEWER_WORDS = ['inbox', 'website', 'plugin', 'changelog', 'backend', 'frontend'];
// A folder that the app itself makes on every Mac with sessions of another one. Its settings say «Sessions from other Macs».
const NAMES_BY_THE_APP = ['From other Macs'];
const SMALLEST_OCR_WIDTH = 1500;
const READERS = 4;
const PICTURE_NAME = /^[a-z0-9-]+\.(webp|jpg)$/;
const run = promisify(execFile);

const PATTERNS = [
  { what: 'a home folder', pattern: /\/(Users|home)\/[A-Za-z0-9._-]+|~\/(Downloads|Desktop|Documents|briefs)\b/ },
  { what: 'a mail address', pattern: /[\w.+-]+@(?!example\.(com|org)\b)[\w-]+\.[a-z]{2,}/i },
  { what: 'a key or token', pattern: /\b(sk-[\w-]{12,}|gh[opsu]_\w{20,}|github_pat_\w+|xox[abpr]-[\w-]+|AKIA[A-Z0-9]{12,}|eyJ[\w-]{20,}|lin_api_\w+)/ },
  { what: 'Korean text (the made-up projects are in English)', pattern: /[가-힣]{2,}/ },
];

const escaped = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const holds = (text, word) => new RegExp(`(^|[^\\p{L}\\p{N}])${escaped(word)}([^\\p{L}\\p{N}]|$)`, 'iu').test(text);
// Words read out of a picture lose or gain spaces, dots and hyphens; a long name is looked for without them, and with i, l and 1 as one.
const LONG_ENOUGH_TO_SQUEEZE = 9;
const squeezed = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/[il1|]/g, 'i').replace(/0/g, 'o');

function gitValue(key) {
  return spawnSync('git', ['config', '--global', key], { encoding: 'utf8' }).stdout.trim();
}

function namesInTheApp() {
  if (!fs.existsSync(APP_CONFIG)) return [];
  const { workspaces = [], folders = [], remoteHosts = [], sessionFolders = [] } = JSON.parse(fs.readFileSync(APP_CONFIG, 'utf8'));
  const listed = (value) => (Array.isArray(value) ? value : Object.values(value ?? {}).flat());
  return [
    ...workspaces.flatMap((workspace) => [workspace.name, path.basename(workspace.path ?? ''), ...(workspace.sessions ?? []).map((session) => session.name)]),
    ...[...listed(folders), ...listed(remoteHosts), ...listed(sessionFolders)].flatMap((entry) => [entry?.name, entry?.host]),
  ];
}

// Only the unusual ones are of use here, see the plain words below. demo.mjs makes sure that the app has none of the bots.
function namesOfBots() {
  if (!fs.existsSync(BOTS_FOLDER)) return [];
  return fs.readdirSync(BOTS_FOLDER, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith('.')).map((entry) => entry.name);
}

/** The real names this Mac knows. */
export function realNames() {
  const user = os.userInfo().username;
  const always = [os.hostname().replace(/\.local$/, ''), user, gitValue('user.name'), gitValue('user.email')];
  const madeUp = MADE_UP_SOURCES.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  const plainWords = new Set([...(fs.existsSync(WORD_LIST) ? fs.readFileSync(WORD_LIST, 'utf8').split('\n') : []), ...NEWER_WORDS, ...NAMES_BY_THE_APP]);
  const fromApp = [...namesInTheApp(), ...namesOfBots()].filter((name) => typeof name === 'string' && name.trim().length >= SHORTEST_NAME)
    .filter((name) => !plainWords.has(name.trim()) && !holds(madeUp, name.trim()) && !squeezed(madeUp).includes(squeezed(name)));
  return [...new Set([...always, ...fromApp].map((name) => name?.trim()).filter(Boolean))];
}

/** Kinds of private words in a text, without the words themselves. */
export function privateKindsIn(text, names = realNames()) {
  const kinds = PATTERNS.filter(({ pattern }) => pattern.test(text)).map(({ what }) => what);
  const squeezedText = squeezed(text);
  const found = names.filter((name) => holds(text, name) || (squeezed(name).length >= LONG_ENOUGH_TO_SQUEEZE && squeezedText.includes(squeezed(name)))).length;
  return found > 0 ? [...kinds, `${found} name(s) of this Mac or its projects`] : kinds;
}

async function wordsInPicture(file, scratch) {
  const { stdout: width } = await run('magick', ['identify', '-format', '%w', file]);
  const png = path.join(scratch, `${path.basename(file)}.png`);
  await run('magick', [file, '-resize', `${Math.max(100, Math.ceil((SMALLEST_OCR_WIDTH / Number(width)) * 100))}%`, png]);
  const { stdout } = await run('tesseract', [png, '-', '--psm', '11'], { env: { ...process.env, OMP_THREAD_LIMIT: '1' } });
  return stdout;
}

export async function privateInRelease(version, site = SITE) {
  const names = realNames();
  const folder = path.join(site, 'public/changelog', version);
  const entries = fs.readdirSync(folder, { withFileTypes: true });
  const pictures = entries.filter((entry) => entry.isFile() && PICTURE_NAME.test(entry.name)).map((entry) => entry.name);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'changelog-private-'));
  // What is not read here must not be there: another kind of picture, a link, a folder.
  const problems = entries.filter((entry) => !pictures.includes(entry.name)).map((entry) => `${entry.name}: not a plain webp or jpg file, so it was not checked`);
  if (pictures.length === 0) problems.push('there are no pictures');
  let wordsRead = 0;
  const waiting = [...pictures];
  const reader = async () => {
    for (let name = waiting.pop(); name; name = waiting.pop()) {
      const words = await wordsInPicture(path.join(folder, name), scratch);
      const count = words.split(/\s+/).filter(Boolean).length;
      if (count === 0) problems.push(`${name}: no word could be read in it, so it was not checked`);
      wordsRead += count;
      problems.push(...privateKindsIn(words, names).map((kind) => `${name}: ${kind}`));
    }
  };
  try {
    await Promise.all(Array.from({ length: READERS }, reader));
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
  const written = fs.readFileSync(path.join(site, 'content/changelog', `${version}.json`), 'utf8');
  // As written and as read: «\\u0041» is a letter too.
  const texts = `${written}\n${JSON.stringify(JSON.parse(written))}`;
  problems.push(...privateKindsIn(texts, names).map((kind) => `${version}.json: ${kind}`));
  if (namesInTheApp().filter(Boolean).length === 0) problems.push('the names of the real projects could not be read from CLI Manager on this Mac, so they were not compared');
  return { pictures: pictures.length, wordsRead, names: names.length, problems: problems.sort() };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const version = process.argv[2];
  if (!version) throw new Error('give the version: node scripts/changelog-shots/private.mjs 1.64.0');
  const { pictures, wordsRead, names, problems } = await privateInRelease(version);
  for (const problem of problems) console.error(`✗ ${problem}`);
  console.log(`${pictures} picture(s), ${wordsRead} words read, compared with ${names} real names: ${problems.length === 0 ? 'nothing private' : `${problems.length} problem(s)`}`);
  if (problems.length > 0) process.exit(1);
}
