// Record the moving picture at the top of the CLI Manager README, in the climanager-demo style (brand repo):
// one short story, a drawn cursor, key labels, the window on a dark gradient, no zoom.
// Run: CLIM_ROOT=<built CLImanger checkout> heavy-run -- node <site repo>/scripts/app-screenshots/readme-demo.mjs <out folder>
// Then: zsh <site repo>/scripts/app-screenshots/readme-demo.sh <out folder>
// The window stays hidden and nothing takes focus. Same made-up projects as the other pictures; no agent runs.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { launchDemo, sizeSharpWindow, linkChat, CHAT_SESSION_ID, DEMO_ROOT, WT_PATH, PIXELS, takePicture } from './lib.mjs';

const OUT = process.argv[2];
if (!OUT) throw new Error('usage: readme-demo.mjs <out folder>');
const FRAMES = path.join(OUT, 'frames');
fs.mkdirSync(FRAMES, { recursive: true });
if (fs.readdirSync(FRAMES).length > 0) throw new Error(`${FRAMES} is not empty: use a new folder for each take`);

const WINDOW = { width: 1120, height: 700 };
const GLIDE_MS = 650;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The made-up dev server's port: the first scene shows it running. Reading the session over the API would turn it green.
const DEV_PORT = 4317;
await new Promise((resolve, reject) => {
  const probe = net.createServer().once('error', () => reject(new Error(`port ${DEV_PORT} is in use: wait for the other demo to end`)));
  probe.listen(DEV_PORT, () => probe.close(resolve));
});

const { app, page, api } = await launchDemo({ settings: { showHomeWorkspace: false } });
const events = [];
const frames = [];
let startedAt = 0;
let recording = false;
let cursor = { x: WINDOW.width / 2, y: WINDOW.height * 0.6 };
const now = () => (Date.now() - startedAt) / 1000;
const log = (event) => events.push({ t: Number(now().toFixed(3)), ...event });

async function glideTo(x, y, ms = GLIDE_MS) {
  const from = { ...cursor };
  const steps = Math.round(ms / 25);
  for (let i = 1; i <= steps; i++) {
    const p = i / steps;
    const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    cursor = { x: from.x + (x - from.x) * eased, y: from.y + (y - from.y) * eased };
    log({ type: 'move', x: Math.round(cursor.x), y: Math.round(cursor.y) });
    await page.mouse.move(cursor.x, cursor.y);
    await sleep(ms / steps);
  }
}

async function click(locator, pause) {
  await locator.waitFor({ state: 'visible', timeout: 10_000 });
  const box = await locator.boundingBox();
  await glideTo(box.x + Math.min(box.width / 2, 120), box.y + box.height / 2);
  log({ type: 'down', x: Math.round(cursor.x), y: Math.round(cursor.y), bbox: [box.x, box.y, box.width, box.height].map(Math.round) });
  await page.mouse.down();
  await sleep(60);
  await page.mouse.up();
  await sleep(pause);
}

async function press(label, combo, pause) {
  log({ type: 'key', key: label });
  await page.keyboard.press(combo);
  await sleep(pause);
}

async function record() {
  while (recording) {
    const t = now();
    const { picture } = await takePicture(page, { format: 'jpeg', quality: 95 });
    const file = `${String(frames.length).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(FRAMES, file), picture);
    frames.push({ t, file });
  }
}

// The change the conversation talks about, in the worktree where that conversation is
function writeChange() {
  fs.copyFileSync(path.join(DEMO_ROOT, 'projects/payments-api/src/webhooks.ts'), path.join(WT_PATH, 'src/webhooks.ts'));
  fs.writeFileSync(path.join(WT_PATH, 'src/webhooks.test.ts'), `test('recovers after a rejected try', async () => {
  ledger.rejectTimes(2);
  await expect(handleWebhook(event)).resolves.toBeUndefined();
});

test('gives up after MAX_RETRIES', async () => {
  ledger.rejectTimes(MAX_RETRIES);
  await expect(handleWebhook(event)).rejects.toThrow('ledger rejected');
});
`);
}

const session = (name) => page.locator('[data-session-item]').getByText(name, { exact: true }).first();
const closeTips = async () => {
  for (const close of ['[data-whats-new-tip-close]', 'button[aria-label="Dismiss"]']) {
    for (const button of await page.locator(close).all()) await button.click({ timeout: 2000 }).catch(() => {});
  }
};
const must = (label, reply) => { if (reply?.error) throw new Error(`${label}: ${reply.error.message}`); return reply; };

try {
  writeChange();
  await sizeSharpWindow(app, WINDOW.width, WINDOW.height);
  await sleep(2500);
  await session('Claude · webhook retry').click();
  await sleep(2500);
  must('chat', await linkChat(api));
  await sleep(1500);
  await page.getByTestId('view-toggle-chat').first().click();
  await page.getByTestId('chat-turn').first().waitFor({ timeout: 15_000 });
  await session('git log').click();
  await sleep(1500);
  must('checklist', await api('POST', '/v1/checklists', { title: 'v2.4 release', project: 'payments-api',
    items: ['Review webhook retries', 'Run contract tests', 'Update the payment flow docs', 'Tag v2.4.0'] }));
  await session('dev server').click();
  await sleep(1500);
  await closeTips();
  await page.mouse.move(cursor.x, cursor.y);
  await sleep(800);

  startedAt = Date.now();
  recording = true;
  const recorder = record();
  log({ type: 'move', x: Math.round(cursor.x), y: Math.round(cursor.y) });
  await sleep(1300);

  // 1 Sessions of every project in one window: look at two of them
  await click(session('git log'), 1300);

  // 2 Agents ask for a person while you are elsewhere
  must('login', await api('POST', '/v1/inbox', { sessionId: 's-web-dev', kind: 'login', text: 'Sign in to the staging dashboard, then tell me' }));
  await sleep(500);
  must('review', await api('POST', '/v1/inbox', { sessionId: CHAT_SESSION_ID, kind: 'review', text: 'Webhook retries are in and tests pass — please review the diff' }));
  await sleep(1100);
  await click(page.locator('[data-testid="inbox-button"][data-inbox-placement="sidebar"]').first(), 2400);

  // 3 Open the session that asked, and read what changed
  await click(page.getByText('Go to session', { exact: true }).first(), 1900);
  await click(page.locator('button[title^="Review Diff"]').first(), 2900);
  await press('esc', 'Escape', 1100);

  // 4 Tick it off
  await click(page.getByTestId('checklist-chip').first(), 1500);
  await click(page.getByTestId('checklist-item-check').first(), 2200);

  recording = false;
  await recorder;
} finally {
  recording = false;
  const header = { type: 'header', display: { w: WINDOW.width * PIXELS, h: WINDOW.height * PIXELS, pointsW: WINDOW.width, pointsH: WINDOW.height } };
  fs.writeFileSync(path.join(OUT, 'demo.events.jsonl'), [header, ...events].map((e) => JSON.stringify(e)).join('\n') + '\n');
  const lasts = frames.map((frame, i) => (frames[i + 1]?.t ?? frame.t + 0.1) - frame.t);
  if (frames.length > 0) {
    const lines = frames.flatMap((frame, i) => [`file 'frames/${frame.file}'`, `duration ${lasts[i].toFixed(4)}`]);
    fs.writeFileSync(path.join(OUT, 'frames.txt'), [...lines, `file 'frames/${frames.at(-1).file}'`].join('\n') + '\n');
  }
  await page.screenshot({ path: path.join(OUT, 'last.png'), timeout: 5000 }).catch(() => {});
  console.log(`${frames.length} pictures in ${frames.at(-1)?.t.toFixed(1)}s, ${events.filter((e) => e.type === 'down').length} clicks`);
  await app.close();
  fs.rmSync(DEMO_ROOT, { recursive: true, force: true });
}
