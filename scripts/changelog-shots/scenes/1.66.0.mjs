import fs from 'node:fs';
import path from 'node:path';
import { PLAN } from '../demo.mjs';
import { DEMO_ROOT } from '../../app-screenshots/lib.mjs';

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

const QUESTION = 'Which title should the guide use?';
const ANSWERS = ['Getting started', 'Quick start'];
const SAID = 'I sorted 12 new issues. Should I close the two duplicates?';

// Bots start the plain «claude»: from here on that is the pretend agent. A bot's turn is short, any other session keeps working.
function pretendClaude() {
  const mock = path.join(process.env.CHANGELOG_MOCK_ROOT, 'scripts/mock-cli/chat-mock.cjs');
  const asks = `${QUESTION}|${ANSWERS[0]}|The name people already know|${ANSWERS[1]}|Shorter and easier to scan`;
  fs.writeFileSync(path.join(DEMO_ROOT, 'bin/claude'), `#!/bin/sh
for word in "$@"; do
  case "$before" in --session-id|--resume) id="$word";; esac
  before="$word"
done
folder="$HOME/.claude/projects/$(pwd -P | sed 's/[^A-Za-z0-9]/-/g')"
mkdir -p "$folder"
case "$PWD" in */bots/*) time=2500;; *) time=600000;; esac
exec '${process.execPath}' '${mock}' --transcript "$folder/$id.jsonl" --work-ms "$time" --says '${SAID}' --question '${asks}' "$@"
`, { mode: 0o755 });
  // A shell writes its history as it closes, while the folder is being deleted.
  fs.appendFileSync(path.join(DEMO_ROOT, 'home/.zshrc'), 'unset HISTFILE\n');
}

// The same bots, sessions and question in both apps; only the page that shows them differs.
async function showWork({ page, api, until }) {
  pretendClaude();
  const say = async (id, text) => {
    await until(`the agent for «${text}»`, async () => JSON.stringify(await api('GET', `/v1/sessions/${id}/output`)).includes('(mock)'));
    await api('POST', `/v1/sessions/${id}/input`, { text });
  };
  const { sessionId: asking } = await api('POST', '/v1/bots/release-notes/open');
  const { sessionId: sorting } = await api('POST', '/v1/bots/triage/open');
  for (const [workspaceId, name] of [['ws-docs', 'Update the guide'], ['ws-web', 'Check the links']]) {
    const { session } = await api('POST', '/v1/sessions', { workspaceId, name, command: 'claude' }, { 'X-Caller-Session': asking });
    await say(session.id, `${name}.`);
  }
  await say(asking, 'QUESTION');
  await page.getByTestId('sidebar-view-menu').first().click();
  await page.getByTestId('sidebar-view-menu-list').locator('[data-view-tab="board"]').click();
  await page.locator('button[title^="Close Sidebar"]').click();
  // The page must be reading the sessions when this turn ends, or nobody saw it end.
  await page.locator('[data-board-loading]').waitFor({ state: 'detached' });
  await say(sorting, 'Sort the new issues.');
  await page.mouse.move(5, 5);
  return { page };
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
        await page.getByTestId('phone-star-note').filter({ hasText: NOTE }).isVisible() &&
        // The alert that the session finished lies over the first row and leaves by itself.
        await page.getByTestId('phone-droplet').count() === 0;
    },
    leave: ({ page }) => page.close(),
  },
  {
    id: 'work',
    title: 'See your bots and answer them in Work',
    description: 'Work replaces Board. Bots come first, a simple question can be answered in the list, and a finished reply stays under Your turn until you press Done.',
    clip: { x: 88, y: 84, width: 804, height: 596 },
    alt: { before: 'Board with a column for each bot and one for the other sessions', after: 'Work with a bot’s question and its answers, a finished reply under Your turn, and the two bots' },
    run: showWork,
    async shown({ page, side }) {
      const board = page.locator('[data-board-page][data-active="true"]');
      if (side === 'before') {
        return await board.getByText(QUESTION).isVisible() && await board.getByText('0/2 finished').isVisible() &&
          await board.getByText('1 not seen').isVisible();
      }
      const card = board.locator('[data-work-question][data-on-card="true"]');
      return await card.getByText(QUESTION).isVisible() && await card.getByText(ANSWERS[1]).isVisible() &&
        await board.locator('[data-work-turn-text]').filter({ hasText: SAID }).isVisible() &&
        await board.locator('[data-work-turn-done]').isEnabled() && await board.getByText('2 below').isVisible();
    },
    async leave({ page }) {
      await page.locator('[data-page-tab-close="app:board"]').click();
      await page.locator('button[title^="Open Sidebar"]').first().click();
    },
  },
];
