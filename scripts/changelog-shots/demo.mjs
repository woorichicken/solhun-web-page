// The app the pictures are taken from: the isolated demo of ../app-screenshots/lib.mjs plus what the changelog scenes need —
// sessions with a pretend agent, bots, a phone, and pictures with twice the pixels. Everything in it is made up.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchDemo, sizeWindow, CLIM_ROOT, DEMO_ROOT, WT_PATH, CHAT_CONVERSATION_ID } from '../app-screenshots/lib.mjs';

// Narrow on purpose: a cut-out part keeps its words large enough to read at half of the page's width.
export const MAC = { width: 900, height: 800 };
export const PHONE = { width: 390, height: 844 };
export const PIXELS = 2;
const PHONE_OWNER = 'demo@example.com';
const PHONE_HEADERS = { 'Tailscale-User-Login': PHONE_OWNER, 'X-Forwarded-For': '100.101.102.103' };

export const CHAT = 's-chat';
export const PLAN = 's-plan';
export const LEDGER = 's-ledger';
const PLAN_CONVERSATION_ID = '7f3c2a10-5b4e-4c1d-9a8e-2d6f0b1c3e43';
const DOCS_PATH = path.join(DEMO_ROOT, 'projects', 'docs-site');

// The pretend agent and microphone of the newer app's tests, for both versions, so both draw the same things.
const MOCK_ROOT = process.env.CHANGELOG_MOCK_ROOT ?? CLIM_ROOT;
const MOCK = path.join(MOCK_ROOT, 'scripts/mock-cli/chat-mock.cjs');
const MICROPHONE = path.join(MOCK_ROOT, 'tests/terminal/fixtures/fake-dictation.cjs');
const TIPS_FILE = 'src/renderer/src/components/WhatsNew/whatsNewItems.tsx';

const BOTS = { 'release-notes': 'You write the release notes.', triage: 'You sort new issues.' };

// All of the app's tips as seen already: one of them would lie over the picture.
const seenTips = () => [...fs.readFileSync(path.join(MOCK_ROOT, TIPS_FILE), 'utf8').matchAll(/\bid: '([^']+)'/g)].map((match) => match[1]);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const projectDir = (home, cwd) => path.join(home, '.claude/projects', cwd.replace(/[^A-Za-z0-9]/g, '-'));

function prepareFiles({ home, climHome, bin, transcript }) {
  const agent = (name, cwd, conversation, lines) => {
    const file = path.join(projectDir(home, cwd), `${conversation}.jsonl`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, lines);
    const command = path.join(bin, name, 'claude');
    fs.mkdirSync(path.dirname(command), { recursive: true });
    fs.writeFileSync(command, `#!/bin/sh\nexec '${process.execPath}' '${MOCK}' --transcript '${file}' --continue --work-ms 300 "$@"\n`, { mode: 0o755 });
  };
  agent('chat', WT_PATH, CHAT_CONVERSATION_ID, transcript);
  agent('plan', DOCS_PATH, PLAN_CONVERSATION_ID, '');
  for (const [name, soul] of Object.entries(BOTS)) {
    const dir = path.join(climHome, 'bots', name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'SOUL.md'), `${soul}\n`);
    fs.writeFileSync(path.join(dir, 'MEMORY.md'), '');
  }
  fs.writeFileSync(path.join(DEMO_ROOT, 'tailscale.json'), JSON.stringify({
    BackendState: 'Running',
    Self: { UserID: 42, HostName: 'macbook', DNSName: 'macbook.example.ts.net.', TailscaleIPs: ['100.100.1.1'] },
    User: { 42: { LoginName: PHONE_OWNER } },
  }));
}

export async function openDemo({ settings = {}, config = {} } = {}) {
  const agentSession = (id, name, folder, conversation) => ({ id, name, cliSessionId: conversation, cliToolName: 'claude', cliCommand: path.join(DEMO_ROOT, 'bin', folder, 'claude') });
  const demo = await launchDemo({
    sessions: {
      'ws-pay-wt': [agentSession(CHAT, 'Webhook retries', 'chat', CHAT_CONVERSATION_ID)],
      'ws-docs': [agentSession(PLAN, 'Docs refresh', 'plan', PLAN_CONVERSATION_ID)],
      'ws-pay': [{ id: LEDGER, name: 'Ledger' }],
    },
    settings: { phone: { enabled: true, port: 0 }, showHomeWorkspace: false, showSessionStatus: false, ...settings },
    config: { onboarding: { whatsNewSeen: seenTips() }, ...config },
    env: {
      CLIMANAGER_PHONE_TAILSCALE_STATUS: path.join(DEMO_ROOT, 'tailscale.json'), CLIMANAGER_TEST_MAC_NAME: 'MacBook', CLAUDE_CONFIG_DIR: path.join(DEMO_ROOT, 'home/.claude'),
      CLIMANAGER_DICTATION_HELPER: MICROPHONE, FAKE_DICTATION_MODE: 'ok',
    },
    prepare: prepareFiles,
  });
  const { app, page, api } = demo;
  page.setDefaultTimeout(15_000);
  await sizeWindow(app, MAC.width, MAC.height);
  const cdp = await sharpen(page, MAC);
  /** Another window height for one scene; without a number, back to the usual one. */
  const setHeight = (height = MAC.height) => cdp.send('Emulation.setDeviceMetricsOverride', { ...MAC, height, deviceScaleFactor: PIXELS, mobile: false });
  await page.getByText('No active ports detected').waitFor({ state: 'hidden' });

  const select = async (id) => {
    await page.locator(`[data-session-item="${id}"]`).first().click();
    await wait(600);
  };
  const openChat = async (id) => {
    await select(id);
    await page.getByTestId('view-toggle-chat').first().click();
    const chat = page.locator(`[data-testid="chat-view"][data-session-id="${id}"]:visible`);
    await chat.getByTestId('chat-composer').waitFor();
    await wait(700);
    return chat;
  };
  return { ...demo, wait, select, openChat, setHeight, openPhone: (route, options) => openPhone(app, page, route, options), api };
}

async function sharpen(page, size, phone = false) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: PIXELS, mobile: phone });
  if (phone) await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return cdp;
}

/** The phone page as the Mac's owner sees it. `tap` is a finger, not a mouse. */
async function openPhone(app, page, route = '', { theme = 'dark' } = {}) {
  let state = await page.evaluate(() => window.api.getPhoneState());
  for (let i = 0; i < 40 && !state.port; i++) {
    await wait(250);
    state = await page.evaluate(() => window.api.getPhoneState());
  }
  const opened = app.waitForEvent('window');
  await app.evaluate(({ BrowserWindow, session }, o) => {
    session.fromPartition(o.partition).webRequest.onBeforeSendHeaders((details, callback) => callback({ requestHeaders: { ...details.requestHeaders, ...o.headers } }));
    const win = new BrowserWindow({ ...o.size, useContentSize: true, show: false, webPreferences: { partition: o.partition, backgroundThrottling: false } });
    void win.loadURL(o.url);
  }, { url: `http://127.0.0.1:${state.port}/${route}`, partition: `phone-${Date.now()}`, headers: PHONE_HEADERS, size: PHONE });
  const phone = await opened;
  phone.setDefaultTimeout(15_000);
  await phone.waitForLoadState('domcontentloaded');
  const cdp = await sharpen(phone, PHONE, true);
  await phone.evaluate((chosen) => localStorage.setItem('phone-theme', chosen), theme);
  await phone.reload();
  await phone.waitForLoadState('domcontentloaded');
  const tap = async (target) => {
    await target.waitFor();
    await target.scrollIntoViewIfNeeded();
    const box = await target.boundingBox();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await wait(60);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait(500);
  };
  return { phone, tap };
}

/** Over CDP with its own scale: Electron's screenshots come out with one pixel per point whatever the page's device scale is. */
export async function takePicture(page, file, clip) {
  const area = clip ?? await page.evaluate(() => ({ x: 0, y: 0, width: innerWidth, height: innerHeight }));
  const cdp = await page.context().newCDPSession(page);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...area, scale: PIXELS } });
  await cdp.detach();
  const png = Buffer.from(data, 'base64');
  const width = png.readUInt32BE(16);
  if (width !== area.width * PIXELS) throw new Error(`${path.basename(file)} is ${width} pixels wide, not ${area.width * PIXELS}`);
  fs.writeFileSync(file, png);
}

/** What must not be in a public picture: this Mac's real name, person and home, and any address that is not an example. */
export async function privateWordsIn(page) {
  const words = await page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('input, textarea, select')].map((field) => field.value)].join('\n'));
  const mine = [os.hostname().replace(/\.local$/, ''), os.userInfo().username, os.homedir()].filter((word) => new RegExp(`(^|[^A-Za-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9]|$)`).test(words));
  const mails = (words.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? []).filter((mail) => !/@example\.(com|org)$/.test(mail));
  return [...mine, ...mails];
}
