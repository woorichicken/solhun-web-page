// What changed on screen between 1.63.0 and 1.64.0. The same steps run in both apps; `side` is for a control only one of them has.
import fs from 'node:fs';
import path from 'node:path';
import { WT_PATH } from '../../app-screenshots/lib.mjs';
import { CHAT, DICTATED, PLAN } from '../demo.mjs';

// Long enough for a second message to wait behind the first.
export const demoOptions = () => ({ workMs: 5000 });

const CHANGED_LINE = 'const wait = 500 * 2 ** attempt';
const CHANGED_FILE = `export async function handleWebhook(event) {
  for (let attempt = 0; attempt < 5; attempt++) {
    if (await deliver(event)) return
    ${CHANGED_LINE}
    await sleep(wait)
  }
}
`;

const COMMENT = 'Cap the backoff at one minute.';
const commentBox = (page) => page.locator('textarea[placeholder*="agent change here"]');
const isAsking = async ({ api }) => JSON.stringify(await api('GET', `/v1/sessions/${CHAT}/output`)).includes('Do you want to proceed?');

async function commentOnTheDiff({ page }) {
  fs.writeFileSync(path.join(WT_PATH, 'src/webhooks.ts'), CHANGED_FILE);
  await page.getByTitle('Review Diff').first().click();
  await page.getByText(CHANGED_LINE).last().click();
  await page.getByTitle('Which agent receives this comment').selectOption(CHAT);
  await commentBox(page).fill(COMMENT);
  await page.getByTitle(/^Send to the selected agent/).click();
}

const WAITING = 'Keep the old links working.';
const messageBox = (page) => page.locator(`[data-testid="chat-view"][data-session-id="${PLAN}"]:visible`).getByTestId('chat-composer');

export const scenes = [
  {
    id: 'diff-question',
    title: 'A review comment waits while the agent asks something',
    description: 'Press Send in the Diff window while the agent asks something: the window stays open with your comment and the reason. Before, it closed and the comment was gone.',
    alt: { before: 'The terminal after Send: the window is gone and the question is still open', after: 'The Diff window with the comment kept and a line that says the agent is asking a question' },
    async run(demo) {
      const { page, select, until } = demo;
      await select(CHAT);
      await page.evaluate((id) => window.api.sendChatMessage(id, 'ASK'), CHAT);
      await until('the question', () => isAsking(demo));
      await commentOnTheDiff(demo);
      return { page };
    },
    async shown({ page, api, side }) {
      if (!(await isAsking({ api }))) return false;
      if (side === 'before') return (await commentBox(page).count()) === 0;
      return (await page.getByTestId('diff-not-sent').isVisible()) && (await commentBox(page).inputValue()) === COMMENT;
    },
    async leave({ page, wait }) {
      await page.keyboard.press('Escape');
      await wait(300);
    },
  },
  {
    id: 'dictation-keeps',
    title: 'Dictation leaves your words alone',
    description: 'Take a waiting message back with Edit while the microphone listens. It stays, and the words you say go on around it.',
    clip: { x: 280, y: 560, width: 610, height: 212 },
    alt: { before: 'The message box with the dictated words only', after: 'The message box with the message taken back and the dictated words' },
    async run({ page, openChat, until }) {
      const chat = await openChat(PLAN);
      const box = chat.getByTestId('chat-composer');
      await box.fill('Merge the two settings pages.');
      await box.press('Enter');
      await until('the agent at work', () => chat.getByText('Claude is working').first().isVisible());
      await box.fill(WAITING);
      await box.press('Enter');
      await chat.getByTestId('chat-queued-edit').waitFor();
      await chat.getByTestId('chat-dictation').click();
      await until('the microphone', () => chat.getByText('Listening').isVisible());
      await chat.getByTestId('chat-queued-edit').click();
      return { page };
    },
    async shown({ page, side }) {
      const words = await messageBox(page).inputValue();
      return words.includes(DICTATED) && words.includes(WAITING) === (side === 'after');
    },
  },
];
