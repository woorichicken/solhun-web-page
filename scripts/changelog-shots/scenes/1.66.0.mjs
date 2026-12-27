import { PLAN } from '../demo.mjs';

const HOUR = 3_600_000;
const MEMORY = 'Check the examples before publishing.';
const MESSAGES = ['Keep the old links working.', 'Test the examples on a fresh install.'];
const NOTE = 'Before publishing';

// Both apps remember the last bot list. Only the newer one can read the accompanying copy.
async function offlineBot(app) {
  const now = Date.now();
  const problem = 'Desk is offline.';
  const saved = { owner: 'desk', mark: 'draft', asOf: now - HOUR };
  const host = {
    hostId: 'desk', hostName: 'Desk', host: 'desk', problem,
    bots: [{ name: 'editor', sessionId: null, openItems: 0, needsYou: 0 }],
    copied: [{ name: 'editor', ...saved }],
  };
  const details = {
    host: host.host, details: null, memory: null, crons: null, webhooks: null, readAt: now,
    problems: { details: problem, memory: problem, crons: problem, webhooks: problem },
    copy: {
      ...saved, goesAt: saved.asOf + 30 * 24 * HOUR,
      memory: { text: MEMORY, cut: false, changedAt: now - 2 * HOUR },
      soul: { text: 'You review the getting started guide.', cut: false, changedAt: now - 3 * HOUR },
    },
  };
  await app.evaluate(({ ipcMain }, replies) => {
    for (const [channel, reply] of Object.entries(replies)) {
      ipcMain.removeHandler(channel);
      ipcMain.handle(channel, () => reply);
    }
  }, {
    'list-remote-bots': [host],
    'remote-bot-details': details,
    'list-remote-bot-items': { items: [], problem, readAt: null },
  });
}

async function showBot({ app, page, setHeight }) {
  await setHeight(980);
  await offlineBot(app);
  await page.locator('[data-sidebar-bot="release-notes"] [data-sidebar-bot-row]').click({ button: 'right' });
  await page.locator('[data-sidebar-bot-menu="release-notes"] [data-sidebar-bot-settings]').click();
  await page.locator('[data-bots-page-row="desk/editor"]').click();
  await page.locator('button[title^="Close Sidebar"]').click();
  await page.mouse.move(5, 5);
  return { page };
}

async function closeBot({ page, setHeight }) {
  await page.locator('[data-page-tab-close="app:bots"]').click();
  await page.locator('button[title^="Open Sidebar"]').first().click();
  await setHeight();
}

export const scenes = [
  {
    id: 'bot-memory',
    title: 'Read a bot’s notes while its Mac is offline',
    description: 'Open the bot on another Mac in your group. A read-only copy shows what the bot remembered and when the copy was last updated.',
    clip: { x: 267, y: 482, width: 628, height: 338 },
    alt: { before: 'Memory is unavailable while the bot’s Mac is offline', after: 'A read-only copy of the editor bot’s notes with the time of the last update' },
    run: showBot,
    async shown({ page, side }) {
      const memory = page.locator('[data-bot-section="memory"]');
      if (!(await page.locator('[data-bots-page-row="desk/editor"][aria-current="true"]').isVisible())) return false;
      if (side === 'before') return memory.getByText('Read on its own Mac only.').isVisible();
      return await memory.locator('[data-bot-copy]').isVisible() &&
        (await memory.locator('[data-bot-text]').innerText()) === MEMORY &&
        await memory.locator('[data-bot-edit]').isDisabled();
    },
    leave: closeBot,
  },
  {
    id: 'quit-sessions',
    title: 'Keep sessions running when you quit',
    description: 'Turn on Keep Sessions Across Restarts in Settings › Terminal and save before opening sessions. When you press ⌘Q, the quit button shows how many sessions you can keep running.',
    clip: { x: 246, y: 340, width: 600, height: 171 },
    alt: { before: 'Keep Sessions Across Restarts describes app updates', after: 'The setting also explains how to quit and keep sessions running' },
    async run({ page }) {
      await page.locator('button[title^="Settings"]').first().click();
      await page.getByTestId('settings-category-terminal').click();
      const toggle = page.getByTestId('keep-sessions-switch');
      await toggle.scrollIntoViewIfNeeded();
      if ((await toggle.getAttribute('aria-checked')) === 'false') await toggle.click();
      await page.mouse.move(5, 5);
      return { page };
    },
    async shown({ page, side }) {
      const row = page.locator('[data-setting="keep-sessions-across-restarts"]');
      return await row.getByRole('switch', { checked: true }).isVisible() &&
        await row.getByTestId('kept-sessions-revert-note').isVisible() &&
        (await row.innerText()).includes('Quit, Keep Sessions Running') === (side === 'after');
    },
    leave: ({ page }) => page.getByRole('button', { name: 'Cancel', exact: true }).click(),
  },
  {
    id: 'phone-stars',
    title: 'Read starred messages and notes',
    description: 'On your phone, tap More (⋯) above the session list, then Starred. Tap a message to read it. Manage stars and notes on your Mac.',
    isNew: true,
    clip: { x: 0, y: 0, width: 390, height: 220 },
    alt: { after: 'Two messages starred in Docs refresh, one with the note Before publishing' },
    async run({ openChat, openPhone, until }) {
      const chat = await openChat(PLAN);
      const box = chat.getByTestId('chat-composer');
      for (const text of MESSAGES) {
        await box.fill(text);
        await box.press('Enter');
        const turn = chat.locator('[data-testid="chat-turn"][data-role="user"]').filter({ hasText: text });
        await turn.hover();
        const star = turn.getByTestId('chat-star');
        await star.click();
        await until('starred message', async () => (await star.getAttribute('aria-pressed')) === 'true');
      }
      const note = chat.getByTestId('chat-star-note');
      await note.fill(NOTE);
      await note.press('Enter');
      const { phone, tap } = await openPhone();
      await phone.getByTestId('phone-session-row').first().waitFor();
      await tap(phone.getByTestId('phone-list-more'));
      await tap(phone.getByTestId('phone-stars-entry'));
      return { page: phone };
    },
    async shown({ page }) {
      const rows = await page.getByTestId('phone-star-row').allTextContents();
      return rows.length === MESSAGES.length && MESSAGES.every((text) => rows.some((row) => row.includes(text))) &&
        await page.getByTestId('phone-star-note').filter({ hasText: NOTE }).isVisible();
    },
    leave: ({ page }) => page.close(),
  },
];
