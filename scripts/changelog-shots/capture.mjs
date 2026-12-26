// Takes the before/after pictures of one release and writes content/changelog/<version>.json with them. See README.md.
// Run: heavy-run --short -- node scripts/changelog-shots/capture.mjs --before <built checkout> --after <built checkout> [--only id,id] [--drafts <dir>]
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { checkAll, MAX_PICTURE_BYTES } from './check.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(HERE, '..', '..');
// An app that shows an error window never answers: give up well before the short lane's two minutes.
const SIDE_LIMIT_MS = 50_000;
const QUALITIES = [86, 80, 72, 64, 56, 48];

const { values: args } = parseArgs({ options: {
  before: { type: 'string' }, after: { type: 'string' }, only: { type: 'string' }, drafts: { type: 'string' }, side: { type: 'string' },
} });
if (!args.before || !args.after) throw new Error('--before and --after are needed: built CLImanger checkouts of the two versions');
const versionOf = (checkout) => JSON.parse(fs.readFileSync(path.join(checkout, 'package.json'), 'utf8')).version;
const [version, previousVersion] = [versionOf(args.after), versionOf(args.before)];
const drafts = args.drafts ?? path.join('/private/tmp', `changelog-shots-${version}`);
const { scenes, demoOptions } = await import(pathToFileURL(path.join(HERE, 'scenes', `${version}.mjs`)).href);
const only = args.only?.split(',');
const picked = only ? scenes.filter((scene) => only.includes(scene.id)) : scenes;
const draftOf = (scene, side, part) => path.join(drafts, `${scene.id}-${side}-${part}.png`);

if (args.side) await shootSide(args.side);
else publish();

async function shootSide(side) {
  const { openDemo, privateWordsIn, takePicture } = await import('./demo.mjs');
  setTimeout(() => {
    console.error(`${side}: nothing for ${SIDE_LIMIT_MS / 1000} s, stopped`);
    process.exit(1);
  }, SIDE_LIMIT_MS).unref();
  const demo = await openDemo(demoOptions?.() ?? {});
  try {
    // New screens last: what they leave behind would be in one app's later pictures only.
    const order = [...picked.filter((scene) => !scene.isNew), ...(side === 'after' ? picked.filter((scene) => scene.isNew) : [])];
    for (const scene of order) {
      const { page } = await scene.run({ ...demo, side });
      await demo.wait(500);
      const found = await privateWordsIn(page);
      if (found.length > 0) throw new Error(`${scene.id} (${side}) shows ${found.length} private word(s); the picture was not taken`);
      if (scene.clip) await takePicture(page, draftOf(scene, side, 'part'), scene.clip);
      await takePicture(page, draftOf(scene, side, 'full'));
      await scene.leave?.({ ...demo, side, page });
      console.log(`${side} ${scene.id}`);
    }
  } finally {
    await demo.app.close();
  }
}

function toWebp(png, name) {
  const file = path.join(SITE, 'public/changelog', version, `${name}.webp`);
  for (const quality of QUALITIES) {
    execFileSync('cwebp', ['-quiet', '-m', '6', '-sharp_yuv', '-q', String(quality), png, '-o', file]);
    if (fs.statSync(file).size <= MAX_PICTURE_BYTES) break;
  }
  const [width, height] = execFileSync('magick', ['identify', '-format', '%w %h', file], { encoding: 'utf8' }).split(' ').map(Number);
  return { src: `/changelog/${version}/${name}.webp`, width, height };
}

function shotOf(scene, side) {
  const full = draftOf(scene, side, 'full');
  const part = draftOf(scene, side, 'part');
  const name = `${scene.id}-${side}`;
  if (!scene.clip) return { ...toWebp(full, name), alt: scene.alt[side], full: null };
  return { ...toWebp(part, name), alt: scene.alt[side], full: toWebp(full, `${name}-full`) };
}

/** Where the cut-out is in the whole window, in percent. */
function partOf({ clip }, shot) {
  if (!clip) return null;
  const windowSize = { width: shot.full.width / (shot.width / clip.width), height: shot.full.height / (shot.height / clip.height) };
  const percent = (points, all) => Math.round((points / all) * 1000) / 10;
  return { left: percent(clip.x, windowSize.width), top: percent(clip.y, windowSize.height), width: percent(clip.width, windowSize.width), height: percent(clip.height, windowSize.height) };
}

function publish() {
  fs.rmSync(drafts, { recursive: true, force: true });
  fs.mkdirSync(drafts, { recursive: true });
  fs.mkdirSync(path.join(SITE, 'public/changelog', version), { recursive: true });
  // One after the other: both use the same made-up folders, so their paths are the same in both pictures.
  for (const side of ['before', 'after']) {
    const run = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), '--drafts', drafts, '--side', side], {
      stdio: 'inherit', env: { ...process.env, CLIM_ROOT: path.resolve(args[side]), CHANGELOG_MOCK_ROOT: path.resolve(args.after) },
    });
    if (run.status !== 0) throw new Error(`the ${side} pictures were not taken`);
  }

  const contentFile = path.join(SITE, 'content/changelog', `${version}.json`);
  const kept = only && fs.existsSync(contentFile) ? JSON.parse(fs.readFileSync(contentFile, 'utf8')).changes : [];
  const changes = scenes.flatMap((scene) => {
    if (!picked.includes(scene)) return kept.filter((change) => change.id === scene.id);
    const { id, title, description, highlight = null } = scene;
    const after = shotOf(scene, 'after');
    return [{ id, title, description, highlight, part: partOf(scene, after), before: scene.isNew ? null : shotOf(scene, 'before'), after }];
  });
  if (picked.includes(scenes[0])) {
    const cover = draftOf(scenes[0], 'after', scenes[0].clip ? 'part' : 'full');
    execFileSync('magick', [cover, '-resize', '1200x630^', '-gravity', 'south', '-extent', '1200x630', '-strip', '-quality', '84', path.join(SITE, 'public/changelog', version, 'og.jpg')]);
  }
  const updatedAt = new Date().toLocaleDateString('sv-SE');
  fs.writeFileSync(contentFile, `${JSON.stringify({ version, previousVersion, updatedAt, ogImage: `/changelog/${version}/og.jpg`, changes }, null, 2)}\n`);
  const { problems } = checkAll();
  for (const problem of problems) console.error(`✗ ${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log(`wrote ${path.relative(SITE, contentFile)} · look at every picture before you commit it`);
}
