import fs from 'node:fs';
import path from 'node:path';
import { PLAN } from '../demo.mjs';
import { DEMO_ROOT } from '../../app-screenshots/lib.mjs';

const QUESTION = 'Which title should the guide use?';
const ANSWERS = ['Getting started', 'Quick start'];
const SAID = 'I sorted 12 new issues. Should I close the two duplicates?';
const MINE = 'Keep the old links working.';
const MORE = 'Also list the pages that moved.';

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

let sessionsStarted = false;

async function openWork(page) {
  await page.getByTestId('sidebar-view-menu').first().click();
  await page.getByTestId('sidebar-view-menu-list').locator('[data-view-tab="board"]').click();
  await page.locator('button[title^="Close Sidebar"]').click();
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
  sessionsStarted = true;
  await openWork(page);
  // The page must be reading the sessions when this turn ends, or nobody saw it end.
  await page.locator('[data-board-loading]').waitFor({ state: 'detached' });
  await say(sorting, 'Sort the new issues.');
  await page.mouse.move(5, 5);
  return { page };
}

const activeBoard = (page) => page.locator('[data-board-page][data-active="true"]');
const showLayout = (page, view) => activeBoard(page).locator(`button[data-work-view="${view}"]`).click();

async function leaveWork({ page }) {
  await page.locator('[data-page-tab-close="app:board"]').click();
  await page.locator('button[title^="Open Sidebar"]').first().click();
}

export const scenes = [
  {
    id: 'reply-to-yourself',
    title: 'Reply to your own messages',
    description: 'Point at a message you sent and press Reply. It is quoted above the message box, so you can add to what you asked. This works on your phone too.',
    clip: { x: 267, y: 90, width: 628, height: 438 },
    alt: { before: 'A message you sent, with no Reply', after: 'The message quoted above the message box, with more words being written' },
    async run({ openChat, until, setHeight, side }) {
      // Low enough that the message and the message box fit in one picture.
      await setHeight(560);
      const chat = await openChat(PLAN);
      const box = chat.getByTestId('chat-composer');
      await box.fill(MINE);
      await box.press('Enter');
      const mine = chat.locator('[data-testid="chat-turn"][data-role="user"]').filter({ hasText: MINE });
      await until('the answer', async () => (await chat.locator('[data-testid="chat-turn"][data-role="assistant"]').count()) > 0);
      await mine.hover();
      if (side === 'after') await mine.getByTestId('chat-reply').click();
      await box.fill(MORE);
      return { page: chat.page() };
    },
    async shown({ page, side }) {
      const chat = page.locator(`[data-testid="chat-view"][data-session-id="${PLAN}"]:visible`);
      const quoted = await chat.getByTestId('chat-reply-card').filter({ hasText: MINE }).count();
      return quoted === (side === 'after' ? 1 : 0) && (await chat.getByTestId('chat-composer').inputValue()).endsWith(MORE);
    },
    async leave({ page, setHeight }) {
      const chat = page.locator(`[data-testid="chat-view"][data-session-id="${PLAN}"]:visible`);
      await chat.getByTestId('chat-composer').fill('');
      await setHeight();
    },
  },
  {
    id: 'work-tree',
    title: 'See who works for whom in Work',
    description: 'Work opens as a tree: each bot with the sessions it opened under it. Reply and Done are on the line. Switch to List at the top right to get the earlier layout back.',
    clip: { x: 88, y: 84, width: 804, height: 596 },
    alt: { before: 'Work as a list, with a question on top and the bots below', after: 'Work as a tree, with the sessions of each bot under it' },
    async run(demo) {
      await showWork(demo);
      const { page, side } = demo;
      if (side === 'after') await activeBoard(page).locator('[data-work-bundle]').first().click();
      await page.mouse.move(5, 5);
      return { page };
    },
    async shown({ page, side }) {
      const board = activeBoard(page);
      if (side === 'before') return await board.getByText(QUESTION).first().isVisible() && await board.locator('[data-work-turn-text]').filter({ hasText: SAID }).isVisible();
      return await board.locator('button[data-work-view="tree"][aria-pressed="true"]').isVisible() && await board.getByText(QUESTION).first().isVisible() &&
        await board.getByText(SAID).first().isVisible() && await board.locator('[data-work-line]').filter({ hasText: 'Update the guide' }).isVisible();
    },
    leave: leaveWork,
  },
  {
    id: 'work-teams',
    title: 'One card for each team',
    description: 'Choose Teams at the top right of Work. A card holds a bot, its leads and its conversations, and counts what waits for you.',
    isNew: true,
    clip: { x: 88, y: 84, width: 804, height: 596 },
    alt: { after: 'Work with one card for each bot and the sessions it opened' },
    async run(demo) {
      // the tree scene before this one already started the bots
      if (sessionsStarted) await openWork(demo.page);
      else await showWork(demo);
      await showLayout(demo.page, 'teams');
      await demo.page.mouse.move(5, 5);
      return { page: demo.page };
    },
    async shown({ page }) {
      const board = activeBoard(page);
      return await board.locator('button[data-work-view="teams"][aria-pressed="true"]').isVisible() && await board.locator('[data-work-team]').count() >= 2;
    },
    leave: leaveWork,
  },
];
