import fs from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT } from '../../app-screenshots/lib.mjs';
import { CHAT, PLAN } from '../demo.mjs';

const HOST = { id: 'build', name: 'Build server', target: 'build.example.com', enabled: true, defaultCwd: '~/projects', createdAt: 1 };
const SSH = path.join(DEMO_ROOT, 'fake-ssh');
const MESSAGE = 'Remove the old guide previews.';
const UPLOAD = '/demo/.climanager/chat-attachments/2026-12-30/1798589000000-abcdef01.png';

function day(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('sv-SE');
}

// Seed the same lists in both apps. The older app ignores the deadlines on individual items.
function checklists() {
  const lists = [
    ['Launch day', 'Publish the guide', 'Test checkout', 'Send the email', 'Check the links', 'Read the feedback'],
    ['Sign up', 'Verify email', 'Try a new account'],
    ['Receipts', 'Check email copy', 'Print a receipt'],
    ['Mobile app', 'Test on a phone', 'Check the icons'],
    ['Pricing', 'Review the plans', 'Update the table'],
    ['Help center', 'Check the links', 'Review the FAQ'],
    ['Payments', 'Test refunds', 'Check the totals'],
    ['Storefront', 'Update photos', 'Review the cart'],
    ['Analytics', 'Check page views', 'Review signups'],
  ];
  const due = [day(1) + ' 09:00', day(-1), day(2) + ' 14:00', day(0)];
  return lists.map(([title, ...items], index) => ({
    id: 'list-' + index, title, client: 'app', workspaceId: 'ws-web', starred: index === 0, createdAt: index + 1, updatedAt: index + 1,
    items: items.map((text, i) => ({ id: 'item-' + index + '-' + i, text, createdAt: i + 1, due: index === 0 ? due[i] : undefined })),
  }));
}

// The pretend agent only prints the approval. As in T2070, its top edge is above the terminal.
function askForCleanup(agent) {
  const lines = Array.from({ length: 80 }, (_, i) => '   previews/guide-' + (100 + i) + '.html ' + '\\');
  const command = [' Bash command', ' rm -- ' + '\\', ...lines, '   previews/index.html', ' Dangerous rm operation'];
  const start = "rule(), ' Bash command', ' Create a probe file', dashes(), ' touch /tmp/chat-mock-probe', dashes()";
  if (!agent.includes(start)) throw new Error('The mock approval changed');
  return agent.replace("text === 'ASKLATER'", "text === '" + MESSAGE + "'")
    .replace(start, command.map(line => JSON.stringify(line)).join(', '))
    .replace(/ +\{ label: 'Yes, and [^']+' \},\n/g, '')
    .replaceAll('touch /tmp/chat-mock-probe', 'rm -- previews/guide-100.html …')
    .replaceAll('Create a probe file', 'Remove old guide previews');
}

export const demoOptions = () => ({
  config: {
    remoteHosts: [HOST], checklists: checklists(),
    sessionTabs: { ids: ['s-web-dev'], activeId: 's-web-dev', previewIds: [] },
  },
  env: { CLIMANAGER_TEST_SSH: SSH, CLIMANAGER_TEST_REMOTE_BRIDGE: 'exit 3' },
  prepare() {
    // An empty tmux session list. No connection or transfer is made.
    fs.writeFileSync(SSH, `#!/bin/sh
printf '%s\\n' "$@" | grep -oE '__CLIM_TMUX_[a-z0-9]+__' | head -1
`, { mode: 0o755 });
  },
  workMs: 1500,
  asks: askForCleanup,
});

async function aside(page) {
  await page.mouse.move(5, 5);
  await page.evaluate(() => document.activeElement?.blur());
}

async function showLists({ page, select, until }) {
  await select('s-docs');
  await page.getByTestId('checklist-chip').click();
  await page.getByTestId('checklist-row').filter({ hasText: 'Launch day' }).click();
  await until('Launch day', () => page.getByTestId('checklist-title').filter({ hasText: 'Launch day' }).isVisible());
}

const closeLists = ({ page }) => page.locator('[data-page-tab-close="app:checklists"]').click();
const dialog = page => page.getByRole('dialog', { name: 'New session' });
const sendCode = page => dialog(page).getByRole('switch', { name: "Send this project's code" });
const approval = page => page.getByTestId('chat-prompt-card').filter({ hasText: 'Do you want to proceed?' });

async function sidebar(page, view) {
  const menu = page.getByTestId('sidebar-view-menu');
  if (await menu.getAttribute('data-view') === view) return;
  await menu.click();
  await page.getByTestId('sidebar-view-menu-list').locator(`[data-view-option="${view}"]`).click();
}

// A made-up chart attached to a turn on another Mac.
function retryChart() {
  const chart = document.createElement('canvas');
  chart.width = 480;
  chart.height = 352;
  const ctx = chart.getContext('2d');
  ctx.scale(4, 4);
  ctx.fillStyle = '#f1f5ff';
  ctx.fillRect(0, 0, 120, 88);
  ctx.fillStyle = '#17294c';
  ctx.font = 'bold 13px system-ui';
  ctx.fillText('Retries', 9, 17);
  ctx.textAlign = 'center';
  ctx.fillText('42', 100, 17);
  [14, 23, 19, 28, 42].forEach((value, i) => {
    const x = 20 + i * 20;
    ctx.fillStyle = i === 4 ? '#2256c7' : '#89b2f7';
    ctx.beginPath();
    ctx.roundRect(x - 7, 64 - value, 14, value, [3, 3, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#17294c';
    ctx.font = 'bold 11px system-ui';
    ctx.fillText('MTWTF'[i], x, 79);
  });
  return chart.toDataURL();
}

async function remoteChat({ app, page, openChat }) {
  const picture = await page.evaluate(retryChart);
  // The same remote conversation on both sides. Only the newer app asks for the picture.
  await app.evaluate(({ ipcMain }, { id, file, picture }) => {
    const turn = (role, text) => ({ role, ts: null, parts: [{ kind: 'text', text }] });
    const turns = [turn('user', '@' + file + '\nWhich day had the most retries?'), turn('assistant', 'Friday had the most retries, with 42.')];
    ipcMain.removeHandler('conversation-get');
    ipcMain.handle('conversation-get', (_, sessionId) => sessionId !== id ? null : ({
      sessionId, remoteHost: 'Studio', agent: 'claude', conversationId: 'webhook-retries', turns, totalTurns: turns.length,
      truncated: false, working: false, prompt: null, queued: [], meta: null, revision: 1,
    }));
    ipcMain.removeHandler('chat-read-remote-picture');
    ipcMain.handle('chat-read-remote-picture', (_, sessionId, name) => sessionId === id && name === file ? picture : null);
  }, { id: CHAT, file: UPLOAD, picture });
  await openChat(CHAT);
  await aside(page);
  return { page };
}

export const scenes = [
  {
    id: 'item-deadlines',
    title: 'Sort checklist items by deadline',
    description: 'Give each item a date and an optional time. Choose By deadline to see what’s due first.',
    clip: { x: 270, y: 103, width: 622, height: 326 },
    alt: {
      before: 'Launch day in list order, with Publish the guide first',
      after: 'By deadline puts the overdue checkout test first, followed by today’s link check',
    },
    async run(demo) {
      const { page, side } = demo;
      await showLists(demo);
      if (side === 'after') await page.getByTestId('checklist-order-due').click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const first = page.getByTestId('checklist-item-text').first();
      const dates = await page.getByTestId('checklist-item-due').count();
      if (side === 'before') return !dates && await first.innerText() === 'Publish the guide';
      return dates === 4 && await first.innerText() === 'Test checkout';
    },
    leave: closeLists,
  },
  {
    id: 'find-checklists',
    title: 'Find a checklist by an item',
    description: 'With nine or more checklists, search by name or item. A matching item appears under the list name.',
    clip: { x: 279, y: 98, width: 255, height: 282 },
    alt: {
      before: 'The list shows project names below checklist titles',
      after: 'A search for email shows three lists and the matching item in each',
    },
    async run(demo) {
      const { page, side } = demo;
      await showLists(demo);
      if (side === 'after') await page.getByTestId('checklist-find').fill('email');
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const rows = page.getByTestId('checklist-row');
      if (side === 'before') return await rows.count() === 9 && !(await page.getByTestId('checklist-find').isVisible());
      const matches = await rows.getByTestId('checklist-row-item').allInnerTexts();
      return await page.getByTestId('checklist-find').inputValue() === 'email' && matches.length === 3 && matches.every(text => text.includes('email'));
    },
    leave: closeLists,
  },
  {
    id: 'send-code',
    title: 'Send a commit to an SSH host',
    description: 'In New session, choose an SSH host and turn on Send this project’s code. The session opens in a copy of the current commit.',
    clip: { x: 225, y: 120, width: 450, height: 560 },
    alt: {
      before: 'New session on Build server with a folder to choose',
      after: 'Send this project’s code is on, with the commit and its destination folder shown',
    },
    async run({ page, side, select }) {
      await select('s-docs');
      await sidebar(page, 'list');
      await page.getByTestId('all-sessions-new-session').click();
      const win = dialog(page);
      await win.locator('[data-related-new-workspace]').click();
      await win.locator('[data-project-option="ws-web"]').click();
      await win.locator('[data-new-session-host]').selectOption(HOST.id);
      await win.locator('[data-new-session-attach][data-state="ready"]').waitFor();
      if (side === 'after') await sendCode(page).click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      if (await dialog(page).locator('[data-new-session-host]').inputValue() !== HOST.id) return false;
      if (side === 'before') return !(await sendCode(page).isVisible());
      return await sendCode(page).isChecked() && await dialog(page).locator('[data-new-session-remote-cwd]').evaluate(field => field.readOnly && !!field.value);
    },
    async leave({ page }) {
      await page.keyboard.press('Escape');
      await dialog(page).waitFor({ state: 'hidden' });
      await sidebar(page, 'folders');
    },
  },
  {
    id: 'answer-in-terminal',
    title: 'See when to answer in Terminal',
    description: 'When Chat can’t show the full delete command, the reason and Answer in Terminal appear above the command.',
    clip: { x: 289, y: 138, width: 586, height: 252 },
    alt: {
      before: 'The approval card starts with a long list of preview files',
      after: 'A warning that the full delete command is missing, with Answer in Terminal at the top',
    },
    async run({ page, openChat }) {
      const chat = await openChat(PLAN);
      await chat.getByTestId('chat-composer').fill(MESSAGE);
      await page.keyboard.press('Enter');
      await approval(page).waitFor();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const card = approval(page);
      if (await card.getAttribute('data-answerable') !== 'false') return false;
      const why = await card.locator('.chat-prompt-why').innerText();
      const button = await card.getByTestId('chat-prompt-terminal').boundingBox();
      const command = await card.getByTestId('chat-prompt-context').boundingBox();
      if (!button || !command) return false;
      if (side === 'before') return why.includes('answered in the terminal') && button.y > command.y;
      return why.includes('full delete command') && button.y < command.y;
    },
  },
  {
    id: 'remote-pictures',
    title: 'See pictures from another Mac in Chat',
    description: 'Pictures pasted into a chat on another Mac appear in the conversation. Click a picture to enlarge it.',
    clip: { x: 289, y: 138, width: 586, height: 233 },
    alt: {
      before: 'The message includes a file path above the question about retries',
      after: 'A chart of webhook retries appears in the message, with Friday highest at 42',
    },
    run: remoteChat,
    async shown({ page, side }) {
      const bubble = page.getByTestId('chat-user-text').filter({ hasText: 'Which day had the most retries?' }).first();
      if (!(await bubble.isVisible())) return false;
      if (side === 'before') return (await bubble.innerText()).includes(UPLOAD);
      return bubble.locator('img').evaluateAll(images => images.length === 1 && images[0].naturalWidth === 480);
    },
  },
];
