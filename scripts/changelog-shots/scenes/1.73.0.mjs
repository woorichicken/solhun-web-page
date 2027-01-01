import { CHAT, LEDGER, PLAN } from '../demo.mjs';

const MINUTE = 60_000;
const LAST_WORDS = 'Tell me which one goes first.';
const REQUESTS = [
  {
    sessionId: PLAN,
    kind: 'review',
    text: 'The guide is ready to read. The part about webhooks is new, the examples now use the same test account, and two old pictures are gone. ' +
      `I left the page about refunds as it was, because its numbers are not final. ${LAST_WORDS}`,
    minutes: 4,
  },
  { sessionId: CHAT, kind: 'question', text: 'The tests pass. Should I open a pull request?', minutes: 12 },
  { sessionId: LEDGER, kind: 'login', text: 'Sign in to the test account for me.', minutes: 35 },
];
const BOT = 'release-notes';
const QUESTION = 'Which feature goes first?';

export function demoOptions() {
  const now = Date.now();
  const inbox = REQUESTS.map(({ minutes, ...request }, index) => ({ id: `request-${index}`, ...request, at: now - minutes * MINUTE, createdAt: now - minutes * MINUTE, client: 'app' }));
  return { config: { inbox } };
}

/** Away with the mouse and the keys. */
async function aside(page) {
  await page.mouse.move(5, 5);
  await page.evaluate(() => document.activeElement?.blur());
}
const closeTab = (name) => ({ page }) => page.locator(`[data-page-tab-close="app:${name}"]`).click();

export const scenes = [
  // needs #802
  {
    id: 'sidebar-asleep-bots',
    title: 'Sleeping bots leave the sidebar',
    description: 'The sidebar no longer lists bots that are asleep, unless one needs you. Turn on Show bots that are asleep in Settings, Sidebar to see them all.',
    clip: { x: 0, y: 560, width: 267, height: 240 },
    alt: {
      before: 'The bottom of the sidebar with two sleeping bots',
      after: 'The same place with one line saying that all bots are asleep and where to show them',
    },
    async run({ page }) {
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const bots = await page.locator('[data-sidebar-bot]').count();
      const said = await page.locator('[data-sidebar-bots-all-asleep]').count();
      return side === 'before' ? bots === 2 && said === 0 : bots === 0 && said === 1;
    },
  },
  // needs #823
  {
    id: 'inbox-whole-request',
    title: 'Press a request again to read all of it',
    description: 'The Inbox list shows two lines of a request. Press the chosen one again and the rest opens in place. One more press folds it.',
    clip: { x: 272, y: 90, width: 246, height: 430 },
    alt: {
      before: 'The Inbox with the chosen request cut off after two lines',
      after: 'The same request with all of its words',
    },
    async run({ page, until }) {
      await page.getByTestId('inbox-button').first().click();
      const row = page.locator('[data-inbox-request="request-0"]');
      await until('the chosen request', () => page.locator('[data-inbox-banner="request-0"]').isVisible());
      await row.click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const text = page.locator('[data-inbox-request="request-0"] [data-inbox-text]');
      const whole = await text.evaluate((box) => box.scrollHeight <= box.clientHeight + 1);
      return await page.locator('[data-inbox-request]').count() === REQUESTS.length && whole === (side === 'after');
    },
    leave: closeTab('inbox'),
  },
  // needs #826
  {
    id: 'bot-question-read',
    title: "Mark a bot's question as read",
    description: 'When you have seen a question and cannot answer it yet, press the check on its card. It leaves the yellow count, and the question stays there to be answered.',
    alt: {
      before: 'A question of a bot in a checklist, with no way to mark it as read',
      after: 'The same question with a check beside it, and a grey count',
    },
    async run({ page, api, until, select, side }) {
      const { checklist } = await api('POST', '/v1/checklists', { title: 'Release page', project: 'ws-docs', items: ['Write the first draft', 'Pick the cover'] });
      await api('POST', `/v1/checklists/${checklist.id}/items/1`, {
        assignee: { kind: 'bot', name: BOT }, status: 'needs_you', ask: { text: QUESTION, replies: ['Search', 'Dark mode'] },
      });
      await select(PLAN);
      await page.getByTestId('checklist-chip').click();
      await page.getByTestId('checklist-row').filter({ hasText: 'Release page' }).click();
      await until('the question', () => page.getByTestId('checklist-item-ask').filter({ hasText: QUESTION }).isVisible());
      if (side === 'after') await page.getByTestId('checklist-item-ask-read').click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const button = page.getByTestId('checklist-item-ask-read');
      return await page.getByTestId('checklist-item-ask').filter({ hasText: QUESTION }).isVisible() &&
        (side === 'before' ? await button.count() === 0 : await button.getAttribute('aria-label') === 'Mark as unread');
    },
    leave: closeTab('checklists'),
  },
];
