import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_ROOT } from '../../app-screenshots/lib.mjs';
import { PLAN } from '../demo.mjs';

const PLUGIN = 'example/release-calendar';
const PLUGIN_FILES = {
  'climanager-plugin.json': `${JSON.stringify({
    id: 'release-calendar', name: 'Release Calendar', version: '1.2.0', description: 'Your release dates in a panel beside the terminal.',
    server: 'server.js', panel: { title: 'Releases', entry: 'panel/index.html' },
  }, null, 2)}\n`,
  'README.md': '# Release Calendar\n',
  'server.js': 'process.stdin.resume();\n',
  'panel/index.html': '<!doctype html><title>Releases</title>\n',
};
const PLUGIN_REPOS = path.join(DEMO_ROOT, 'plugin-repos');
/** The other Macs, as the app lists those of a group. The install window is the app's own, and nothing is installed. */
const MACS = [
  { id: 'macbook', name: 'MacBook', local: true, eligible: false, message: '' },
  { id: 'studio', name: 'Studio', eligible: true, message: '' },
  { id: 'laptop', name: 'Laptop', eligible: true, message: '' },
];
const PICKED_MAC = 'Studio';

const HOST = { id: 'h-build', name: 'Build server', target: 'build.example.com', enabled: true, runsCliManager: false, createdAt: 1 };
const SSH = path.join(DEMO_ROOT, 'fake-ssh');
/** What the Check's script prints on a new Linux host. The old version reads only the last four lines. */
const HOST_ANSWER = [
  '__CLIM_HOST_CHECK__', 'system=Linux', 'distribution="Ubuntu 24.04 LTS"', 'cores=8', 'memoryKiB=16777216', 'freeDiskKiB=125829120',
  'packageManager=apt-get', 'git=git version 2.43.0', 'cliManager=-', 'tmux=-', 'claude=-', 'codex=-',
];

const MESSAGE = 'Check the links in the guide';
const COMMAND = 'npm run check-links';
const OPEN = [
  { title: 'Review checkout', project: 'ws-web', items: ['Test on a phone', 'Review the copy', 'Check the totals'], done: 1 },
  { title: 'Plan the release', project: 'ws-mobile', items: ['Pick the features', 'Set a date'], done: 0 },
];
const DONE = [
  { title: 'Publish the guide', project: 'ws-docs', items: ['Check the examples', 'Publish the guide'], done: 2 },
  { title: 'Webhook retries', project: 'ws-pay', items: ['Set a retry limit', 'Run the tests'], done: 2 },
  { title: 'Update the prices', project: 'ws-web', items: ['Change the table', 'Check the totals'], done: 2 },
];

/** The pretend agent asks about a test file of its own. In the picture it asks about the guide. One choice is too long for this window: its end was cut off. */
const WORDS = [["text === 'ASKLATER'", `text === '${MESSAGE}'`], ['touch /tmp/chat-mock-probe', COMMAND], ['Create a probe file', 'Check every link in the guide'], ['/tmp from', 'docs-site from'],
  [' · auto mode handles these prompts for you', '']];

export const demoOptions = () => ({
  config: { plugins: { enabled: true, list: [] }, remoteHosts: [HOST] },
  env: { CLIMANAGER_TEST_PLUGIN_GIT_BASE: PLUGIN_REPOS, CLIMANAGER_TEST_SSH: SSH, CLIMANAGER_TEST_REMOTE_BRIDGE: 'exit 3' },
  prepare() {
    makePluginRepository();
    fs.writeFileSync(SSH, `#!/bin/sh\nsleep 0.4\ncat <<'ANSWER'\n${HOST_ANSWER.join('\n')}\nANSWER\n`, { mode: 0o755 });
  },
  // It asks after some work, as a real one does: asked at once, the app says that it could not see the message go in.
  workMs: 1500,
  asks: (agent) => WORDS.reduce((text, [from, to]) => {
    if (!text.includes(from)) throw new Error(`the pretend agent no longer has «${from}»`);
    return text.replaceAll(from, to);
  }, agent),
});

/** Away with the mouse and the keys: a row under either one shows its checkbox. */
async function aside(page) {
  await page.mouse.move(5, 5);
  await page.evaluate(() => document.activeElement?.blur());
}

function makePluginRepository() {
  const folder = path.join(PLUGIN_REPOS, PLUGIN);
  for (const [name, text] of Object.entries(PLUGIN_FILES)) {
    fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    fs.writeFileSync(path.join(folder, name), text);
  }
  // The same date each time, so the commit in the pictures of both versions is the same.
  const date = '2026-12-01T09:00:00Z';
  const git = (...args) => execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgsign=false', '-c', 'user.name=demo', '-c', 'user.email=demo@example.com', ...args],
    { cwd: folder, stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-qm', 'Release Calendar 1.2.0');
}

async function openSettings(page, category) {
  await page.locator('button[title^="Settings"]').first().click();
  await page.getByTestId(`settings-category-${category}`).click();
}
async function closeSettings({ page }) {
  await page.keyboard.press('Escape');
  await page.getByTestId('settings-category-plugins').waitFor({ state: 'detached' });
}

const cardOf = (page) => page.getByTestId('chat-prompt-card').filter({ hasText: 'Do you want to proceed?' });

export const scenes = [
  {
    id: 'plugin-other-macs',
    title: 'Install a plugin on your other Macs',
    description: 'When you install a plugin from GitHub, choose which other Macs in your group get it too. They get the same commit.',
    clip: { x: 122, y: 148, width: 656, height: 504 },
    alt: { before: 'The install window of a plugin, for this Mac only', after: 'The install window with Choose Macs picked, Studio ticked, and an Install on 2 Macs button' },
    async run({ app, page, side }) {
      await app.evaluate(({ ipcMain }, macs) => {
        ipcMain.removeHandler('plugins-install-macs');
        ipcMain.handle('plugins-install-macs', () => macs);
      }, MACS);
      await openSettings(page, 'plugins');
      await page.getByTestId('plugin-github-spec').fill(PLUGIN);
      await page.getByTestId('plugin-install-github').click();
      const dialog = page.getByTestId('plugin-install-dialog');
      await dialog.getByTestId('plugin-install-files').waitFor();
      if (side === 'after') {
        await dialog.getByLabel('Choose Macs').check();
        await dialog.getByRole('checkbox', { name: PICKED_MAC, exact: true }).check();
      }
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const dialog = page.getByTestId('plugin-install-dialog');
      const button = (await dialog.getByTestId('plugin-install-approve').innerText()).trim();
      if (side === 'before') return button === 'Install' && !(await dialog.innerText()).includes('On which Macs');
      return button === 'Install on 2 Macs' && await dialog.getByRole('checkbox', { name: PICKED_MAC, exact: true }).isChecked() &&
        await dialog.locator('[data-plugin-mac]').count() === MACS.length;
    },
    async leave(demo) {
      await demo.page.getByTestId('plugin-install-cancel').click();
      await closeSettings(demo);
    },
  },
  {
    id: 'linux-host-check',
    title: 'See how a Linux host is doing',
    description: "Check in Settings › Remote hosts now shows a Linux host's distribution, cores, memory and free disk. When git, tmux, Claude Code or Codex is missing, there is an install command to copy.",
    // Written further down in these settings, below the picture.
    appWords: ['agent-swap'],
    clip: { x: 257, y: 240, width: 574, height: 352 },
    alt: { before: 'The result of a check: connected, and which tools are missing', after: 'The same host with its system, free disk and git, and an install command under each missing tool' },
    async run({ page }) {
      await openSettings(page, 'remote-hosts');
      await page.getByTestId('remote-host-check').click();
      await page.getByTestId('remote-host-check-result').waitFor();
      await page.getByRole('heading', { name: 'Other servers' }).evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const result = page.getByTestId('remote-host-check-result');
      const lines = side === 'before' ? ['tmux', 'claude', 'codex'] : ['system', 'free-disk', 'git', 'tmux', 'claude', 'codex'];
      for (const line of lines) if (!(await result.locator(`[data-line="${line}"]`).isVisible())) return false;
      return await result.getByRole('button', { name: /install command/ }).count() === (side === 'after' ? 3 : 0);
    },
    leave: closeSettings,
  },
  {
    id: 'approval-yes-no',
    title: 'Yes and No beside a permission request',
    description: 'When an agent asks to run a command, Yes and No now show beside the question even when its other choices are long. Yes allows it this one time.',
    clip: { x: 289, y: 356, width: 586, height: 330 },
    alt: { before: 'A permission request with four choices listed below it', after: 'The same request with Yes and No buttons beside the question' },
    async run({ page, openChat }) {
      const chat = await openChat(PLAN);
      await chat.getByTestId('chat-composer').fill(MESSAGE);
      await page.keyboard.press('Enter');
      await cardOf(page).waitFor();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const quick = cardOf(page).locator('button[data-testid="chat-prompt-quick"]');
      return await cardOf(page).isVisible() && !(await page.getByText('Could not confirm submission').isVisible()) && await quick.count() === (side === 'after' ? 2 : 0);
    },
    async leave({ page }) {
      await cardOf(page).getByRole('button', { name: /^\s*4?\.?\s*No$/ }).last().click();
      await cardOf(page).waitFor({ state: 'detached' });
    },
  },
  {
    id: 'checklists-done-folded',
    title: 'Finished checklists stay folded',
    description: 'In the Checklists tab, finished lists are folded under Done. Click Done to open them; the app remembers your choice.',
    clip: { x: 267, y: 84, width: 633, height: 400 },
    alt: { before: 'Two open checklists with three finished ones listed below them', after: 'Two open checklists, with the three finished ones folded under Done 3' },
    async run({ page, select, api, until }) {
      for (const { done, ...list } of [...DONE, ...OPEN]) {
        const { checklist } = await api('POST', '/v1/checklists', list);
        for (let item = 1; item <= done; item++) await api('POST', `/v1/checklists/${checklist.id}/items/${item}`, { done: true });
      }
      await select(PLAN);
      await page.getByTestId('checklist-chip').click();
      const first = page.getByTestId('checklist-row').filter({ hasText: OPEN[0].title });
      await first.click();
      await until('the open checklist', () => page.getByTestId('checklist-title').filter({ hasText: OPEN[0].title }).isVisible());
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const rows = await page.getByTestId('checklist-row').count();
      return side === 'before' ? rows === OPEN.length + DONE.length
        : rows === OPEN.length && await page.getByRole('button', { name: `Done ${DONE.length}`, expanded: false }).isVisible();
    },
    async leave({ page }) { await page.locator('[data-page-tab-close="app:checklists"]').click(); },
  },
];
