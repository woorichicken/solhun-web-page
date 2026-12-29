import { CHAT, LEDGER, PLAN } from '../demo.mjs';

const MINUTE = 60_000;
const QUESTION = 'The tests pass. Should I open a pull request?';
const REQUESTS = [
  { sessionId: CHAT, kind: 'question', text: QUESTION, minutes: 4 },
  { sessionId: PLAN, kind: 'review', text: 'The guide is ready. Please read it before I publish.', minutes: 12 },
  { sessionId: LEDGER, kind: 'login', text: 'Sign in to the test account for me.', minutes: 35 },
];
const LEADS = { [CHAT]: 'Webhook retries', [PLAN]: 'Docs refresh' };
const BELOW = [[CHAT, 'ws-pay-wt', 'Retry tests'], [PLAN, 'ws-docs', 'Update the guide'], [PLAN, 'ws-docs', 'Check the links']];
/** A lower window, in points. */
const LOW = 520;
const FOLDED = 'Side projects';
const CHECKLISTS = [
  { title: 'Review checkout', project: 'ws-web', items: ['Test on a phone', 'Review the copy', 'Check the totals'], done: 2 },
  { title: 'Plan the release', project: 'ws-mobile', items: ['Pick the features', 'Set a date'], done: 0 },
  { title: 'Publish the guide', project: 'ws-docs', items: ['Check the examples', 'Update screenshots', 'Test the links', 'Publish the guide'], done: 1 },
];
const STARRED = 'Publish the guide';
const PICKED = ['Publish the guide', 'Review checkout'];

export function demoOptions() {
  const now = Date.now();
  const inbox = REQUESTS.map(({ minutes, ...request }, index) => ({ id: `request-${index}`, ...request, at: now - minutes * MINUTE, createdAt: now - minutes * MINUTE, client: 'app' }));
  return { config: { inbox, sessionTabs: { ids: ['s-web-dev'], activeId: 's-web-dev', previewIds: [] } } };
}

const rowsOf = (page) => page.getByTestId('checklist-row');
const rowOf = (page, title) => rowsOf(page).filter({ hasText: title });
/** Away with the mouse and the keys: a row under either one shows its checkbox. */
async function aside(page) {
  await page.mouse.move(5, 5);
  await page.evaluate(() => document.activeElement?.blur());
}
const closeTab = (name) => ({ page }) => page.locator(`[data-page-tab-close="app:${name}"]`).click();

let checklistsMade = false;

async function openChecklists({ page, select, api, until }) {
  if (!checklistsMade) {
    for (const { done, ...list } of CHECKLISTS) {
      const { checklist } = await api('POST', '/v1/checklists', list);
      for (let item = 1; item <= done; item++) await api('POST', `/v1/checklists/${checklist.id}/items/${item}`, { done: true });
    }
    checklistsMade = true;
  }
  await select(PLAN);
  await page.getByTestId('checklist-chip').click();
  await until('the checklists', async () => (await rowsOf(page).count()) === CHECKLISTS.length);
  await rowOf(page, STARRED).click();
  await page.getByTestId('checklist-title').filter({ hasText: STARRED }).waitFor();
}

export const scenes = [
  {
    id: 'inbox-tab',
    title: 'Answer requests in the Inbox tab',
    description: 'Click the bell to open the Inbox tab. Pick a request on the left, and its session opens beside it, so you can answer there without leaving the list.',
    alt: { before: 'A small list of requests under the bell', after: 'Requests on the left, and the picked one with its session and message box on the right' },
    async run({ page, openChat }) {
      await openChat(CHAT);
      await page.locator('button[title^="Close Sidebar"]').click();
      await page.getByTestId('inbox-button').click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      if (side === 'before') return await page.getByTestId('inbox-popover').locator('[data-inbox-request]').count() === REQUESTS.length;
      const inbox = page.locator('[data-inbox-page][data-active]');
      const session = inbox.locator(`[data-session-peek="${CHAT}"]`);
      return await inbox.locator('[data-inbox-request]').count() === REQUESTS.length &&
        await inbox.locator('[data-inbox-message]').filter({ hasText: QUESTION }).isVisible() &&
        await session.getByTestId('chat-composer').isVisible() && !(await session.innerText()).includes('Working');
    },
    async leave(demo) {
      if (demo.side === 'before') await demo.page.getByTestId('inbox-button').click();
      else await closeTab('inbox')(demo);
      await demo.page.locator('button[title^="Open Sidebar"]').first().click();
    },
  },
  {
    id: 'sidebar-leads',
    title: 'Switch between bots and leads',
    description: 'Choose Leads above the bots in the sidebar to list your lead sessions. The number shows how many sessions work under each one.',
    clip: { x: 0, y: 548, width: 267, height: 252 },
    alt: { before: 'The Bots section of the sidebar, with bots only', after: 'The same section switched to Leads, with two lead sessions' },
    async run({ page, api, side, until }) {
      for (const id of Object.keys(LEADS)) await api('POST', `/v1/sessions/${id}/labels`, { role: 'lead' });
      for (const [lead, workspaceId, name] of BELOW) await api('POST', '/v1/sessions', { workspaceId, name }, { 'X-Caller-Session': lead });
      // Folded, the folders end above the section, so no name is cut off.
      await page.getByText(FOLDED, { exact: true }).click();
      await until('the folder folded', async () => (await page.locator(`[data-session-item="${PLAN}"]`).count()) === 0);
      if (side === 'after') await page.locator('[data-bots-view="leads"]').click();
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const section = page.locator('[data-sidebar-bots]');
      if (side === 'before') return await section.locator('[data-sidebar-bot-row]').count() === 2 && await section.locator('[data-bots-view]').count() === 0;
      const leads = section.locator('[data-sidebar-lead]');
      return await section.locator('[data-bots-view="leads"][aria-pressed="true"]').isVisible() && await leads.count() === 2 &&
        await leads.filter({ hasText: LEADS[PLAN] }).getByLabel('2 below').isVisible() && await leads.filter({ hasText: LEADS[CHAT] }).getByLabel('1 below').isVisible();
    },
    async leave({ page, side }) {
      await page.getByText(FOLDED, { exact: true }).click();
      if (side === 'after') await page.locator('[data-bots-view="bots"]').click();
    },
  },
  {
    id: 'checklist-star',
    title: 'Star a checklist to keep it first',
    description: 'Click the star beside a checklist in the Checklists tab. Starred lists stay above the others.',
    clip: { x: 267, y: 84, width: 633, height: 300 },
    alt: { before: 'Three checklists, with Publish the guide at the bottom', after: 'Publish the guide with a yellow star, first of the three checklists' },
    async run(demo) {
      const { page, side, until } = demo;
      await openChecklists(demo);
      if (side === 'after') {
        await rowOf(page, STARRED).hover();
        await page.getByTestId('checklist-list').getByRole('button', { name: `Star ${STARRED}`, exact: true }).click();
        await until('the starred list first', async () => (await rowsOf(page).first().innerText()).includes(STARRED));
      }
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const stars = page.getByTestId('checklist-list').getByTestId('checklist-star');
      if (await rowsOf(page).count() !== CHECKLISTS.length) return false;
      if (side === 'before') return (await rowsOf(page).last().innerText()).includes(STARRED) && await stars.count() === 0;
      return (await rowsOf(page).first().innerText()).includes(STARRED) && await stars.and(page.locator('[aria-pressed="true"]')).count() === 1;
    },
    leave: closeTab('checklists'),
  },
  {
    id: 'checklist-copy',
    title: 'Copy the checklists you pick',
    description: 'Point at a checklist and tick its box. Tick more if you like, then choose Copy for plain text or Copy for agent to hand them to an agent.',
    isNew: true,
    clip: { x: 267, y: 84, width: 633, height: LOW - 84 },
    alt: { after: 'Two ticked checklists, with Copy and Copy for agent below the list' },
    async run(demo) {
      const { page, setHeight } = demo;
      // Low enough that the lists and the bar below them fit in one picture.
      await setHeight(LOW);
      await openChecklists(demo);
      for (const title of PICKED) {
        await rowOf(page, title).hover();
        await page.getByRole('checkbox', { name: `Select ${title}`, exact: true }).check();
      }
      await aside(page);
      return { page };
    },
    async shown({ page }) {
      const bar = page.getByRole('toolbar', { name: 'Selected checklists' });
      return await bar.getByText(`${PICKED.length} selected`).isVisible() && await bar.getByRole('button', { name: 'Copy for agent' }).isVisible() &&
        await page.getByTestId('checklist-list').locator('input:checked').count() === PICKED.length;
    },
    async leave(demo) {
      await closeTab('checklists')(demo);
      await demo.setHeight();
    },
  },
];
