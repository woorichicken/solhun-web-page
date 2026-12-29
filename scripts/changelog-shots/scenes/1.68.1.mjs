import { PLAN } from '../demo.mjs';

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

/** The pretend agent asks about a test file of its own. In the picture it asks about the guide. */
const WORDS = [["text === 'ASKLATER'", `text === '${MESSAGE}'`], ['touch /tmp/chat-mock-probe', COMMAND], ['Create a probe file', 'Check every link in the guide'], ['/tmp from', 'docs-site from']];

export const demoOptions = () => ({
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
const cardOf = (page) => page.getByTestId('chat-prompt-card').filter({ hasText: 'Do you want to proceed?' });

export const scenes = [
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
