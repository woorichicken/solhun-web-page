import { CHAT, PIXELS, PLAN } from '../demo.mjs';

/** For the checklist, in points: wide enough for its buttons on the title's line, and the cut-out has the shape of the cover picture. */
const LOW = 588;
const WIDE = 1040;
/** The closed sidebar's strip, left out of the cut-out. */
const RAIL = 80;
let widened;
const CHECKLISTS = [
  { title: 'Release week', project: 'ws-docs', items: ['Check the examples', 'Update screenshots', 'Test the links', 'Publish the guide'], done: 2 },
  { title: 'Review checkout', project: 'ws-web', items: ['Test on a phone', 'Review the copy'], done: 0 },
];
const OPENED = CHECKLISTS[0];

/** Away with the mouse and the keys. */
async function aside(page) {
  await page.mouse.move(5, 5);
  await page.evaluate(() => document.activeElement?.blur());
}

const MESSAGE = 'Check the links in the guide';
/** The pretend agent asks about a test file of its own. In the picture it asks about the guide. */
const WORDS = [["text === 'ASKLATER'", `text === '${MESSAGE}'`], ['touch /tmp/chat-mock-probe', 'npm run check-links'],
  ['Create a probe file', 'Check every link in the guide'], ['/tmp from', 'docs-site from'], [' · auto mode handles these prompts for you', '']];

// A session's status is what puts the count on Leads.
export const demoOptions = () => ({
  settings: { showSessionStatus: true },
  workMs: 1500,
  asks: (agent) => WORDS.reduce((text, [from, to]) => {
    if (!text.includes(from)) throw new Error(`the pretend agent no longer has «${from}»`);
    return text.replaceAll(from, to);
  }, agent),
});

export const scenes = [
  {
    id: 'checklist-title-row',
    title: 'Hide done and Delete sit by the title',
    description: 'In a checklist, Hide done and Delete are now beside its name, and Add an item… is the last line.',
    clip: { x: RAIL, y: 84, width: WIDE - RAIL, height: LOW - 84 },
    alt: {
      before: 'A checklist with Hide done and Delete under the box that adds an item',
      after: 'The same checklist with Hide done and Delete by its title and Add an item as the last line',
    },
    async run({ page, select, api, until }) {
      widened = await page.context().newCDPSession(page);
      await widened.send('Emulation.setDeviceMetricsOverride', { width: WIDE, height: LOW, deviceScaleFactor: PIXELS, mobile: false });
      for (const { done, ...list } of CHECKLISTS) {
        const { checklist } = await api('POST', '/v1/checklists', list);
        for (let item = 1; item <= done; item++) await api('POST', `/v1/checklists/${checklist.id}/items/${item}`, { done: true });
      }
      await select(PLAN);
      await page.getByTestId('checklist-chip').click();
      // Without the sidebar the buttons have room on the title's own line.
      await page.locator('button[title^="Close Sidebar"]').click();
      await page.getByTestId('checklist-row').filter({ hasText: OPENED.title }).click();
      await until('the checklist', () => page.getByTestId('checklist-title').filter({ hasText: OPENED.title }).isVisible());
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const title = await page.getByTestId('checklist-title').filter({ hasText: OPENED.title }).boundingBox();
      const remove = await page.getByTestId('checklist-delete').boundingBox();
      const first = await page.getByTestId('checklist-item-text').first().boundingBox();
      if (!title || !remove || !first) return false;
      const besideTitle = Math.abs((remove.y + remove.height / 2) - (title.y + title.height / 2)) < 8;
      return await page.getByTestId('checklist-hide-done').isVisible() && (side === 'before' ? remove.y > first.y : besideTitle);
    },
    async leave({ page, setHeight }) {
      await page.locator('[data-page-tab-close="app:checklists"]').click();
      await page.locator('button[title^="Open Sidebar"]').first().click();
      await widened.detach();
      await setHeight();
    },
  },
  {
    id: 'phone-drawer-blur',
    title: 'The session list blurs what is behind it',
    description: 'On your phone, the session behind the open session list is now blurred, so its cut-off words no longer compete with the list.',
    alt: {
      before: 'The session list open on a phone, with readable words of a chat beside it',
      after: 'The same list, with the chat beside it blurred',
    },
    async run({ openPhone }) {
      const { phone, tap } = await openPhone(`?session=${CHAT}`);
      await phone.getByText('Retries are in.').waitFor();
      // Bots folded away in both, so the lists are the same and only the cover differs.
      await phone.evaluate(() => localStorage.setItem('phone-bots-collapsed', 'true'));
      await phone.reload();
      await phone.getByText('Retries are in.').waitFor();
      await tap(phone.getByTestId('phone-menu-button'));
      await phone.getByTestId('phone-scrim').waitFor();
      return { page: phone };
    },
    async shown({ page, side }) {
      const filter = await page.getByTestId('phone-scrim').evaluate((cover) => getComputedStyle(cover).backdropFilter);
      return await page.getByTestId('phone-session-row').first().isVisible() && filter.includes('blur') === (side === 'after') &&
        await page.getByTestId('phone-droplet').count() === 0;
    },
    leave: ({ page }) => page.close(),
  },
  // needs #799
  {
    id: 'phone-asleep-bots',
    title: "Sleeping bots leave the phone's list",
    description: "List on your phone no longer shows bots that are asleep, unless something waits for you there. Turn on Show bots that are asleep in the phone's settings to see them.",
    clip: { x: 0, y: 0, width: 390, height: 380 },
    alt: {
      before: "The phone's List with two sleeping bots above the sessions",
      after: "The phone's List with one line saying all bots are asleep above the sessions",
    },
    async run({ openPhone }) {
      const { phone } = await openPhone();
      await phone.getByTestId('phone-session-row').first().waitFor();
      return { page: phone };
    },
    async shown({ page, side }) {
      const bots = await page.getByTestId('phone-bot-row').count();
      const said = await page.getByTestId('phone-bots-all-asleep').count();
      return (side === 'before' ? bots === 2 && said === 0 : bots === 0 && said === 1) && await page.getByTestId('phone-droplet').count() === 0;
    },
    leave: ({ page }) => page.close(),
  },
  {
    id: 'sidebar-bots-leads',
    title: 'Bots and Leads buttons are the same width',
    description: 'The two buttons above the bots in the sidebar now have equal widths, also when one of them shows a count.',
    clip: { x: 0, y: 582, width: 267, height: 122 },
    alt: {
      before: 'A narrow Bots button beside a wider Leads button with a count',
      after: 'Bots and Leads buttons of equal width, with a count on Leads',
    },
    async run({ page, api, openChat, until }) {
      await api('POST', `/v1/sessions/${PLAN}/labels`, { role: 'lead' });
      // The lead asks a question, so Leads has a count.
      const chat = await openChat(PLAN);
      await chat.getByTestId('chat-composer').fill(MESSAGE);
      await page.keyboard.press('Enter');
      await until('the count on Leads', () => page.locator('[data-bots-view="leads"]').getByLabel('1 waiting').isVisible());
      await aside(page);
      return { page };
    },
    async shown({ page, side }) {
      const bots = await page.locator('[data-bots-view="bots"]').boundingBox();
      const leads = await page.locator('[data-bots-view="leads"]').boundingBox();
      if (!bots || !leads) return false;
      const difference = Math.abs(bots.width - leads.width);
      return await page.locator('[data-bots-view="leads"]').getByLabel('1 waiting').isVisible() && (side === 'before' ? difference > 2 : difference < 1);
    },
  },
];
