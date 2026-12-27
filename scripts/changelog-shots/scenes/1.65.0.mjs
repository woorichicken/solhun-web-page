import fs from 'node:fs';
import path from 'node:path';
import { CHAT, LEDGER, PLAN } from '../demo.mjs';
import { WT_PATH } from '../../app-screenshots/lib.mjs';

const HOUR = 3_600_000;
const NOTICES = [
  'Checkout review\nTest the new payment form on a phone before merging.',
  'Release notes\nInclude a link to the migration guide.',
];
const CHECKLIST = 'Publish the guide';
const QUOTE = 'Wait one second before the first retry.';
const HOOK = 'Run the tests for each file you change. Include the results in your reply.';
const closeTab = (name) => ({ page }) => page.locator(`[data-page-tab-close="app:${name}"]`).click();

async function showNotices(app) {
  const now = Date.now();
  const notices = NOTICES.map((text, index) => ({
    id: String(index), text, target: { all: true }, targetLabel: 'All', macs: [], client: 'app',
    createdAt: now - (index + 1) * HOUR, until: null, status: 'active', releasedAt: null,
    sessions: [
      { sessionId: CHAT, name: 'Webhook retries', workspaceName: 'acme-web', at: now, state: 'read' },
      { sessionId: PLAN, name: 'Docs refresh', workspaceName: 'docs-site', at: now, state: 'sent' },
    ],
  }));
  await app.evaluate(({ ipcMain }, rows) => {
    ipcMain.removeHandler('get-notices');
    ipcMain.handle('get-notices', () => rows);
  }, notices);
}

const JOBS = ['Check docs links', 'Sort new issues', 'Review changes', 'Draft docs', 'Check examples', 'Collect feedback', 'Plan next week', 'Update the index', 'Review tests'];

export function demoOptions() {
  const now = Date.now();
  const autocrons = JOBS.map((name, index) => ({
    id: String(index), name, mode: 'bot', bot: 'triage', enabled: false, schedule: `0 ${index + 8} * * *`,
    prompt: index === 0 ? 'Check the links in the guide and list any broken ones.' : name,
    missed: { policy: 'skip', withinMinutes: 60 }, createdAt: now, updatedAt: now, createdBy: 'app',
  }));
  return { config: {
    sessionTabs: { ids: ['s-web-dev'], activeId: 's-web-dev', previewIds: [] },
    autocrons, autocronRuns: [],
  } };
}

export const scenes = [
  {
    id: 'checklists',
    title: 'Checklists open in a tab',
    description: 'Click the progress count in the header to see all your checklists. Pick one to work through its items without losing sight of the others.',
    clip: { x: 84, y: 0, width: 816, height: 428 },
    alt: { before: 'A floating checklist with arrows to switch lists', after: 'The Checklists tab with three lists and the steps for publishing a guide' },
    async run({ page, select, api, until }) {
      await select(PLAN);
      await page.locator('button[title^="Close Sidebar"]').click();
      const { checklist } = await api('POST', '/v1/checklists', {
        title: CHECKLIST, project: 'ws-docs', items: ['Check the examples', 'Update screenshots', 'Test the links', 'Publish the guide'],
      });
      const chip = page.getByTestId('checklist-chip');
      await until('the guide checklist', async () => (await chip.getAttribute('data-checklist-id')) === checklist.id);
      await api('POST', '/v1/checklists', { title: 'Review checkout', items: ['Test on mobile', 'Review the copy'] });
      await api('POST', '/v1/checklists', { title: 'Webhook retries', items: ['Set a retry limit', 'Run the tests'] });
      await api('POST', `/v1/checklists/${checklist.id}/items/1`, { done: true });
      await until('one step done', async () => (await chip.getAttribute('data-progress')) === '1/4');
      await chip.click();
      return { page };
    },
    async shown({ page, side }) {
      if (!(await page.getByTestId('checklist-title').filter({ hasText: CHECKLIST }).isVisible())) return false;
      if (side === 'before') return page.getByTestId('checklist-position').isVisible();
      return (await page.getByTestId('checklist-row').count()) === 3 &&
        await page.locator('[data-page-tab="app:checklists"][data-active="true"]').isVisible();
    },
    async leave(demo) {
      if (demo.side === 'before') await demo.page.getByTestId('checklist-chip').click();
      else await closeTab('checklists')(demo);
      await demo.page.locator('button[title^="Open Sidebar"]').first().click();
    },
  },
  {
    id: 'notices',
    title: 'Read a notice beside the list',
    description: 'Pick a notice on the left. The panel on the right shows the full message and which sessions received it.',
    clip: { x: 272, y: 86, width: 628, height: 500 },
    alt: { before: 'Two notices stacked in a single column', after: 'Two notices on the left and the checkout review message with delivery details on the right' },
    async run({ page, app }) {
      await showNotices(app);
      await page.locator('[data-notices-button]').first().click();
      return { page };
    },
    async shown({ page, side }) {
      if (side === 'before') return (await page.locator('[data-notice]').count()) === NOTICES.length;
      return (await page.locator('[data-notice-row]').count()) === NOTICES.length &&
        await page.locator('[data-notice-title]').filter({ hasText: 'Checkout review' }).isVisible();
    },
    leave: closeTab('notices'),
  },
  {
    id: 'important-memos',
    title: 'Show only important memos',
    description: 'Star the memo pages you want to keep handy. Click Important to hide the rest.',
    clip: { x: 272, y: 86, width: 628, height: 255 },
    alt: { before: 'All four session memos in the Memos tab', after: 'The Important filter showing just the two starred pages' },
    async run({ page, side, until }) {
      await page.evaluate(async ({ chat, plan, ledger }) => {
        await window.api.updateSessionMemo('ws-pay-wt', chat, 'Retry limit\nStop after three attempts.');
        await window.api.updateSessionMemo('ws-docs', plan, 'Migration guide\nKeep the old links working.');
        await window.api.updateSessionMemo('ws-pay', ledger, 'Sandbox orders\nExport test receipts.');
      }, { chat: CHAT, plan: PLAN, ledger: LEDGER });
      await page.keyboard.press('Meta+6');
      await until('four memos', async () => (await page.locator('[data-memo-card]:visible').count()) === 4);
      if (side === 'after') {
        for (const id of [CHAT, PLAN]) {
          const card = page.locator(`[data-memo-card="${id}"]`);
          await card.hover();
          await card.locator('[data-memo-star]').click();
        }
        await until('two important pages', async () => (await page.locator('[data-memos-important-count]').innerText()) === '2');
        await page.locator('[data-memos-important]').click();
        await page.mouse.move(5, 5);
      }
      return { page };
    },
    async shown({ page, side }) {
      const count = await page.locator('[data-memo-card]:visible').count();
      if (side === 'before') return count === 4;
      return count === 2 && await page.locator('[data-memos-important][aria-pressed="true"]').isVisible() &&
        (await page.locator('[data-memo-star][aria-pressed="true"]').count()) === 2;
    },
    leave: closeTab('memos'),
  },
  {
    id: 'markdown-comment',
    title: 'Comment on a Markdown passage',
    description: 'Select text in a Markdown preview and click Comment. The quote appears above the message box so you can add a question before sending it.',
    clip: { x: 102, y: 238, width: 696, height: 324 },
    alt: { before: 'A sentence selected in a Markdown preview', after: 'Comment and Copy buttons below the same selected sentence' },
    async run({ page, openChat }) {
      fs.writeFileSync(path.join(WT_PATH, 'src/retries.md'), `# Webhook retries\n\n## Timing\n\nRetry only on network errors. **${QUOTE}**\n\n---\n\n## Retry limit\n\nStop after three retries.\n`);
      const chat = await openChat(CHAT);
      const box = chat.getByTestId('chat-composer');
      await box.fill('Review `src/retries.md`.');
      await box.press('Enter');
      await chat.getByTestId('chat-answer').getByTestId('chat-file-link').filter({ hasText: 'retries.md' }).first().click();
      const sentence = page.getByTestId('file-preview-document').getByText(QUOTE, { exact: true });
      const { x, y, width, height } = await sentence.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().toJSON();
      });
      await page.mouse.move(x + 1, y + height / 2);
      await page.mouse.down();
      await page.mouse.move(x + width - 1, y + height / 2, { steps: 8 });
      await page.mouse.up();
      return { page };
    },
    async shown({ page, side }) {
      if ((await page.evaluate(() => window.getSelection()?.toString())) !== QUOTE) return false;
      if (side === 'before') return !(await page.getByTestId('file-preview-selection').isVisible());
      return await page.getByTestId('file-preview-comment').isVisible() && await page.getByTestId('file-preview-copy').isVisible();
    },
    leave: ({ page }) => page.keyboard.press('Escape'),
  },
  {
    id: 'autocron-search',
    title: 'Find scheduled jobs in Autocron',
    description: 'Search by name or prompt to narrow the list while keeping the selected job in view.',
    clip: { x: 272, y: 86, width: 628, height: 606 },
    alt: { before: 'Nine scheduled jobs beside the details for Check docs links', after: 'A search for docs leaves two jobs with the same details still open' },
    async run({ page, side }) {
      await page.locator('[data-loop-button]').first().click();
      await page.getByTestId('loop-tab-autocron').click();
      await page.getByTestId('autocron-item').filter({ hasText: JOBS[0] }).click();
      if (side === 'after') await page.getByRole('textbox', { name: 'Find jobs' }).fill('docs');
      return { page };
    },
    async shown({ page, side }) {
      return await page.getByTestId('autocron-detail').filter({ hasText: JOBS[0] }).isVisible() &&
        (await page.getByTestId('autocron-item').count()) === (side === 'before' ? JOBS.length : 2);
    },
    leave: closeTab('loop'),
  },
  {
    id: 'hooks',
    title: 'Add instructions in Settings › Hooks',
    description: 'Choose the text Claude Code receives when a session starts or after a conversation is compacted.',
    isNew: true,
    clip: { x: 246, y: 166, width: 600, height: 392 },
    alt: { after: 'The Hooks form with both triggers checked and a reminder to run tests after each change' },
    async run({ page }) {
      await page.locator('button[title^="Settings"]').first().click();
      await page.getByTestId('settings-category-hooks').click();
      await page.getByTestId('text-hook-new').click();
      await page.getByTestId('text-hook-name').fill('Test each change');
      await page.getByTestId('text-hook-add-for').selectOption('all:all');
      await page.getByTestId('text-hook-text').fill(HOOK);
      return { page };
    },
    async shown({ page }) {
      return await page.getByTestId('text-hook-when-start').isChecked() &&
        await page.getByTestId('text-hook-when-compact').isChecked() &&
        await page.getByTestId('text-hook-save').isEnabled() &&
        (await page.getByTestId('text-hook-text').inputValue()) === HOOK;
    },
  },
];
