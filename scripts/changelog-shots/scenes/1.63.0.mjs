// What changed on screen between 1.62.0 and 1.63.0. The same steps run in both apps; `side` is for a control only one of them has.
import path from 'node:path';
import { CHAT, LEDGER, PLAN } from '../demo.mjs';
import { DEMO_ROOT } from '../../app-screenshots/lib.mjs';
import { showMadeUpResources } from './1.63.0-resources.mjs';

const NOW = Date.now();
const job = (id, name, schedule, more = {}) => ({
  id, name, schedule, enabled: true, mode: 'new', agent: path.join(DEMO_ROOT, 'bin/claude'), cwd: path.join(DEMO_ROOT, 'projects/docs-site'), prompt: name,
  missed: { policy: 'skip', withinMinutes: 60 }, createdAt: NOW, updatedAt: NOW, createdBy: 'app', ...more,
});
const JOBS = [
  job('collect', 'Collect merged pull requests', '0 7 * * 1-5', { agent: 'sh collect-merged.sh --since yesterday', ownerBot: 'release-notes' }),
  job('draft', 'Draft the release notes', '30 8 * * 1-5', { mode: 'bot', bot: 'release-notes', agent: undefined, cwd: undefined }),
  job('triage', 'Sort new issues', '0 9 * * *', { mode: 'bot', bot: 'triage', agent: undefined, cwd: undefined }),
  job('deps', 'Weekly dependency check', '0 10 * * 1'),
];

export const demoOptions = () => ({ config: { autocrons: JOBS, autocronRuns: [], autocronCheckedAt: Object.fromEntries(JOBS.map(({ id }) => [id, NOW])) } });

const openSettings = async (page, category) => {
  await page.locator('button[title^="Settings"]').first().click();
  await page.getByTestId(`settings-category-${category}`).click();
};

export const scenes = [
  {
    id: 'chat-reply',
    title: 'Reply to an answer in Chat',
    description: 'Press Reply under an answer, or select words in it. The answer is quoted above your message and goes with it.',
    clip: { x: 280, y: 324, width: 610, height: 444 },
    alt: { before: 'A conversation in Chat with a reply typed in the message box and nothing that says what it answers', after: 'The same conversation with the answer quoted above the message box' },
    async run({ page, openChat, side }) {
      const chat = await openChat(CHAT);
      const answer = chat.getByTestId('chat-turn').last();
      await answer.hover();
      if (side === 'after') await answer.getByTestId('chat-reply').click();
      await chat.getByTestId('chat-composer').fill('Keep the backoff under a minute, then open the PR.');
      return { page };
    },
    shown: async ({ page, side }) => (await page.getByTestId('chat-reply-card').count()) === (side === 'after' ? 1 : 0),
  },
  {
    id: 'system-monitor',
    title: 'See what slowed the Mac down',
    description: 'System Monitor keeps a history. Pick a moment on the chart to see which sessions and apps were using the Mac.',
    clip: { x: 275, y: 92, width: 616, height: 780 },
    alt: { before: 'System Monitor with the numbers of this moment only', after: 'System Monitor with a chart of the last day, what happened, and who was using the Mac' },
    async run({ app, page, wait, setHeight }) {
      await setHeight(900);
      await showMadeUpResources(app);
      await page.locator('button[title="System Monitor"]').click();
      await page.locator('[data-system-monitor-page][data-active="true"]').waitFor();
      await wait(1500);
      const event = page.locator('[data-resource-event="memory-pressure"]');
      if (await event.count()) {
        await event.first().click();
        await wait(600);
        await page.locator('[data-resource-chart]').first().evaluate((chart) => chart.scrollIntoView({ block: 'start' }));
      }
      return { page };
    },
    shown: async ({ page, side }) => (await page.locator('[data-resource-now]').count()) === (side === 'after' ? 1 : 0),
    async leave({ page, setHeight }) {
      await page.keyboard.press('Escape');
      await setHeight();
    },
  },
  {
    id: 'phone-inbox',
    title: 'The inbox on the phone',
    description: 'What your sessions need from you, with a count on the bell. Tap a line to open its session.',
    isNew: true,
    alt: { after: 'The phone page with three requests from sessions in the inbox' },
    async run({ api, openPhone }) {
      await api('POST', '/v1/inbox', { sessionId: CHAT, kind: 'review', text: 'Webhook retries are in and the tests pass. Please look at the diff.' });
      await api('POST', '/v1/inbox', { sessionId: PLAN, kind: 'question', text: 'Two pages describe the same setting. Keep the shorter one?' });
      await api('POST', '/v1/inbox', { sessionId: LEDGER, kind: 'login', text: 'Sign in to the staging dashboard, then tell me here.' });
      const { phone, tap } = await openPhone();
      await tap(phone.getByTestId('phone-inbox-button'));
      return { page: phone };
    },
    shown: async ({ page }) => (await page.getByTestId('phone-inbox-row').count()) === 3,
    leave: ({ page }) => page.close(),
  },
  {
    id: 'phone-autocron',
    title: 'Autocron on the phone',
    description: 'See your scheduled jobs and when they run next. Open one to run it now, pause it or resume it.',
    isNew: true,
    alt: { after: 'The phone page with four scheduled jobs and their next runs' },
    async run({ openPhone }) {
      const { phone, tap } = await openPhone();
      await tap(phone.getByTestId('phone-list-more'));
      await tap(phone.getByTestId('phone-jobs-entry'));
      return { page: phone };
    },
    shown: async ({ page }) => (await page.getByTestId('phone-job-row').count()) === JOBS.length,
    leave: ({ page }) => page.close(),
  },
  {
    id: 'bot-jobs',
    title: "A bot's screen lists the jobs that belong to it",
    description: 'A scheduled job that runs a script can belong to a bot. It is shown, paused and run from the bot’s screen.',
    clip: { x: 465, y: 432, width: 425, height: 334 },
    alt: { before: "A bot's screen with one scheduled job", after: "The same bot's screen with two scheduled jobs, one marked script" },
    async run({ page, wait }) {
      await page.locator('[data-sidebar-bot="release-notes"] [data-sidebar-bot-row]').click({ button: 'right' });
      await page.locator('[data-sidebar-bot-menu="release-notes"] [data-sidebar-bot-settings]').click();
      await page.locator('[data-bot-detail="release-notes"]').waitFor();
      await page.locator('[data-bot-section="crons"]').scrollIntoViewIfNeeded();
      await wait(400);
      return { page };
    },
    shown: async ({ page, side }) => (await page.locator('[data-bot-section="crons"]').getByText('Collect merged pull requests').count() > 0) === (side === 'after'),
    leave: ({ page }) => page.keyboard.press('Escape'),
  },
  {
    id: 'dictation-language',
    title: 'Choose the dictation language',
    description: 'Settings › Chat has the language the microphone listens for. Without a choice it follows the Mac.',
    clip: { x: 256, y: 340, width: 578, height: 272 },
    alt: { before: 'Chat settings without a dictation language', after: 'Chat settings with the dictation language set to English' },
    async run({ page, side, wait }) {
      await openSettings(page, 'chat');
      const end = page.getByTestId('chat-dictation-log-settings');
      await end.scrollIntoViewIfNeeded();
      if (side === 'after') {
        await page.getByTestId('chat-setting-dictation-language').selectOption('en_US');
        await page.getByTestId('chat-setting-dictation-language').scrollIntoViewIfNeeded();
      }
      await wait(400);
      return { page };
    },
    shown: async ({ page, side }) => (await page.getByTestId('chat-setting-dictation-language').count()) === (side === 'after' ? 1 : 0),
    leave: ({ page }) => page.keyboard.press('Escape'),
  },
  {
    id: 'phone-terminal-light',
    title: "The phone's Terminal in the light theme",
    description: 'Keys, buttons and the line you type can be read in the light theme.',
    highlight: { left: 0.5, top: 82.6, width: 99, height: 10.6 },
    alt: { before: "The phone's Terminal in the light theme with faint keys", after: "The phone's Terminal in the light theme with dark, readable keys" },
    async run({ api, openPhone }) {
      await api('POST', `/v1/sessions/${LEDGER}/input`, { text: 'git log --oneline', submit: true });
      const { phone, tap } = await openPhone(`?session=${LEDGER}&view=terminal`, { theme: 'light' });
      await tap(phone.getByTestId('phone-terminal-type'));
      await phone.getByTestId('phone-terminal-line').fill('git status');
      return { page: phone };
    },
    shown: async ({ page }) => (await page.getByTestId('phone-terminal-line').inputValue()) === 'git status',
    leave: ({ page }) => page.close(),
  },
];
