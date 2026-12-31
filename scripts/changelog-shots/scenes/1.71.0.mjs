const HEIGHT = 504;
const ACTIVE = 's-web-dev';
const DRAGGED = 's-pay-log';

const tab = (page, id) => page.locator(`[data-session-tab="${id}"]`);
const mark = (page) => page.locator('[data-split-drop-mark="place"]');

/** The session area filled by panes. */
async function area(page) {
  return page.evaluate(() => {
    const box = document.querySelector('[data-session-pane]').parentElement.parentElement.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  });
}

/**
 * A held drag keeps sending dragover about every 50 ms with a real mouse; Playwright sends it only on move.
 * Matches CLImanger's tests/terminal/t2067-drag-to-split.spec.ts.
 */
async function repeatDragover(page) {
  await page.evaluate(() => {
    window.__stopRepeating?.();
    let last = null;
    const heard = new AbortController();
    const options = { capture: true, signal: heard.signal };
    window.addEventListener('dragover', (event) => {
      if (event.isTrusted) last = { x: event.clientX, y: event.clientY, types: event.dataTransfer.types };
    }, options);
    window.addEventListener('dragleave', (event) => {
      if (event.isTrusted && !event.relatedTarget) last = null;
    }, options);
    const timer = setInterval(() => {
      if (!last) return;
      const dataTransfer = new DataTransfer();
      for (const type of last.types) dataTransfer.setData(type, '');
      document.elementFromPoint(last.x, last.y)?.dispatchEvent(new DragEvent('dragover', {
        bubbles: true, cancelable: true, clientX: last.x, clientY: last.y, dataTransfer,
      }));
    }, 50);
    window.__stopRepeating = () => { clearInterval(timer); heard.abort(); };
    for (const type of ['drop', 'dragend']) window.addEventListener(type, window.__stopRepeating, options);
  });
}

/** Presses `from` and moves over the session area at fractions `(x, y)`, still holding. */
async function dragOver(page, from, x, y, { until, wait }) {
  await from.hover();
  let seen = '';
  await until('tab bounding box', async () => {
    const last = seen;
    seen = JSON.stringify(await from.boundingBox());
    if (seen && seen !== 'null' && seen === last) return true;
    await wait(200);
    return false;
  });
  const start = await from.boundingBox();
  const box = await area(page);
  const x0 = start.x + Math.min(70, start.width / 2);
  await repeatDragover(page);
  await page.mouse.move(x0, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(x0, start.y + start.height / 2 + 10, { steps: 4 });
  await page.mouse.move(box.x + box.width * x, box.y + box.height * y, { steps: 10 });
  await page.mouse.move(box.x + box.width * x + 1, box.y + box.height * y, { steps: 2 });
}

async function rightHalfMarked(page) {
  if (await page.locator('[data-session-tab] > span.w-0\\.5').count() !== 0) return false;
  const drop = mark(page);
  if (!(await drop.isVisible())) return false;
  if ((await drop.innerText()).trim() !== 'Create split view') return false;
  const box = await area(page);
  const at = await drop.boundingBox();
  if (!at || box.width <= 0 || box.height <= 0) return false;
  const fractions = [(at.x - box.x) / box.width, (at.y - box.y) / box.height, at.width / box.width, at.height / box.height];
  const want = [0.5, 0, 0.5, 1];
  return fractions.every((value, index) => Math.abs(value - want[index]) < 0.02);
}

export const scenes = [
  {
    id: 'drag-tab-to-split',
    title: 'Drag a session tab to split view',
    description: 'Drag another session’s tab onto the session area to open it beside what’s on screen. An outline marks the half or quarter the pane will take, up to four panes.',
    isNew: true,
    clip: { x: 268, y: 0, width: 632, height: HEIGHT },
    alt: {
      after: 'Dragging the git log tab over the right half of the session area, with a dashed outline marked Create split view',
    },
    async run({ page, api, until, wait, setHeight }) {
      // Short enough that the tab bar and centered drop mark fit cleanly in the page picture and OG cover.
      await setHeight(HEIGHT);
      await until('dev server output', async () => JSON.stringify(await api('GET', `/v1/sessions/${ACTIVE}/output`)).includes('Ready in 412ms'));
      await dragOver(page, tab(page, DRAGGED), 0.75, 0.5, { until, wait });
      return { page };
    },
    async shown({ page }) {
      return rightHalfMarked(page);
    },
    async leave({ page, setHeight }) {
      await page.evaluate(() => window.__stopRepeating?.());
      await page.keyboard.press('Escape');
      await page.mouse.up();
      await setHeight();
    },
  },
];
