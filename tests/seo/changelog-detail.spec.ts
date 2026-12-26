import { expect, test, type Locator, type Page } from "@playwright/test"
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import os from "node:os"
import path from "node:path"
import { ADDED_RELEASES_FILE } from "../../playwright.config"
import { onlySaved } from "../../lib/release-version"

const root = path.join(__dirname, "../..")
const contentDir = path.join(root, "content/changelog")
const released = readdirSync(contentDir).filter((name) => name.endsWith(".json"))
  .map((name) => JSON.parse(readFileSync(path.join(contentDir, name), "utf8")))
const latest = released.find((release) => release.version === "1.63.0")
const compared = latest.changes.find((change: any) => change.before)
const brandNew = latest.changes.find((change: any) => !change.before)

const WIDTHS = [1440, 768, 390]
const PHONE = { width: 390, height: 844 }
const changeOf = (page: Page, id: string) => page.locator(`article#${id}`)
const isDrawn = (image: Locator) => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0 && element.clientWidth > 0)
const splitOf = async (slider: Locator) => Number(await slider.getAttribute("aria-valuenow"))

test("changelog list leads to a release, its pictures and the next release at every width", async ({ page }) => {
  mkdirSync("seo-results/screens", { recursive: true })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/changelog", { waitUntil: "networkidle" })
    await page.screenshot({ path: `seo-results/screens/changelog-${width}.png` })
    await page.getByRole("link", { name: `Before and after · ${latest.changes.length} screens` }).click()
    await expect(page).toHaveURL(/\/changelog\/1\.63\.0$/)
    await expect(page.locator("h1")).toHaveCount(1)
    await expect(page.getByTestId("screen-change")).toHaveCount(latest.changes.length)
    await expect(page.getByRole("heading", { name: "Improvements (8)" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Fixes (12)" })).toBeVisible()
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => isDrawn(image)).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.screenshot({ path: `seo-results/screens/changelog-1.63.0-${width}.png`, fullPage: true })

    const article = changeOf(page, compared.id)
    await article.getByRole("button", { name: /^Enlarge/ }).click()
    const enlarged = page.getByRole("dialog").locator("img:visible")
    await expect.poll(() => isDrawn(enlarged)).toBe(true)
    if (width === PHONE.width) {
      const [hidden, partStart] = await enlarged.evaluate((image: HTMLImageElement, left) => [image.parentElement!.scrollLeft, (left / 100) * image.offsetWidth], compared.part.left)
      expect(Math.abs(hidden - partStart)).toBeLessThan(2)
    }
    await page.screenshot({ path: `seo-results/screens/changelog-1.63.0-enlarged-${width}.png` })
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    await expect(page.getByRole("link", { name: /Next release/ })).toHaveCount(0)
    await page.getByRole("link", { name: /Previous release/ }).click()
    await expect(page).toHaveURL(/\/changelog\/1\.62\.0$/)
    await page.getByRole("link", { name: /Next release/ }).click()
    await expect(page).toHaveURL(/\/changelog\/1\.63\.0$/)
  }
  expect(errors).toEqual([])
})

test("side by side on a desktop, overlay on a phone, and stacked when a phone picks side by side", async ({ page }) => {
  const boxes = async () => {
    const [before, after] = await changeOf(page, compared.id).locator("figure").all()
    return { before: (await before.boundingBox())!, after: (await after.boundingBox())! }
  }
  const modeButton = (name: string) => changeOf(page, compared.id).getByRole("button", { name })
  await page.goto("/changelog/1.63.0")
  await expect(modeButton("Side by side")).toHaveAttribute("aria-pressed", "true")
  const desktop = await boxes()
  expect(desktop.after.x).toBeGreaterThan(desktop.before.x + desktop.before.width)
  expect(desktop.after.y).toBe(desktop.before.y)
  await expect(changeOf(page, compared.id).getByRole("slider")).toBeHidden()

  await page.setViewportSize(PHONE)
  await page.reload()
  await expect(modeButton("Overlay")).toHaveAttribute("aria-pressed", "true")
  const overlaid = await boxes()
  expect(overlaid.after).toEqual(overlaid.before)
  await modeButton("Side by side").click()
  const stacked = await boxes()
  expect(stacked.after.x).toBe(stacked.before.x)
  expect(stacked.after.y).toBeGreaterThan(stacked.before.y + stacked.before.height)
})

test("the overlay's line follows a drag and the keyboard", async ({ page }) => {
  await page.goto("/changelog/1.63.0")
  const article = changeOf(page, compared.id)
  await article.getByRole("button", { name: "Overlay" }).click()
  const slider = article.getByRole("slider")
  await expect(slider).toHaveAttribute("aria-valuenow", "50")
  const frame = article.locator("figure").last().locator("div")
  await frame.scrollIntoViewIfNeeded()
  const box = (await frame.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  expect(await splitOf(slider)).toBeGreaterThanOrEqual(19)
  expect(await splitOf(slider)).toBeLessThanOrEqual(21)
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await slider.focus()
  await page.keyboard.press("End")
  await expect(slider).toHaveAttribute("aria-valuenow", "100")
  await page.keyboard.press("ArrowLeft")
  await expect(slider).toHaveAttribute("aria-valuenow", "95")
  await page.keyboard.press("Home")
  await expect(slider).toHaveAttribute("aria-valuenow", "0")
})

test("a finger moves the overlay's line on a phone", async ({ browser }) => {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto("/changelog/1.63.0")
  const article = changeOf(page, compared.id)
  const frame = article.locator("figure").last().locator("div")
  await frame.scrollIntoViewIfNeeded()
  const box = (await frame.boundingBox())!
  const cdp = await context.newCDPSession(page)
  const y = box.y + box.height / 2
  const at = (part: number) => [{ x: box.x + box.width * part, y }]
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0.5) })
  for (const part of [0.6, 0.7, 0.8]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(part) })
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await expect.poll(() => splitOf(article.getByRole("slider"))).toBeGreaterThanOrEqual(78)
  await context.close()
})

test("enlarged: the whole window, before and after with the arrow keys, and back to where it was opened", async ({ page }) => {
  await page.goto("/changelog/1.63.0")
  const article = changeOf(page, compared.id)
  const dialog = page.getByRole("dialog")
  await article.locator("figure img").first().click()
  const shown = dialog.locator("img:visible")
  await expect(shown).toHaveAttribute("src", (compared.before.full ?? compared.before).src)
  await page.keyboard.press("ArrowRight")
  await expect(shown).toHaveAttribute("src", (compared.after.full ?? compared.after).src)
  await expect.poll(() => isDrawn(shown)).toBe(true)
  await page.keyboard.press("ArrowLeft")
  await expect(shown).toHaveAttribute("src", (compared.before.full ?? compared.before).src)
  await dialog.getByRole("button", { name: "Close" }).click()
  // The element, not the role: a closed dialog has no role a moment before the page has taken it away.
  await expect(page.locator("dialog")).toHaveCount(0)

  const opener = article.getByRole("button", { name: /^Enlarge/ })
  await opener.press("Enter")
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(opener).toBeFocused()
})

test("enlarged on a phone: with the focus on the picture the arrow keys move it, elsewhere they switch", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/changelog/1.63.0")
  await changeOf(page, compared.id).getByRole("button", { name: /^Enlarge/ }).press("Enter")
  const dialog = page.getByRole("dialog")
  const picture = dialog.getByRole("group", { name: "Picture" })
  const shown = dialog.locator("img:visible")
  await expect.poll(() => isDrawn(shown)).toBe(true)
  await page.keyboard.press("Tab")
  while (!(await picture.evaluate((frame) => frame === document.activeElement))) await page.keyboard.press("Tab")
  const src = await shown.getAttribute("src")
  const start = await picture.evaluate((frame) => frame.scrollLeft)
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => picture.evaluate((frame) => frame.scrollLeft)).toBeGreaterThan(start)
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowLeft")
  await expect.poll(() => picture.evaluate((frame) => frame.scrollLeft)).toBeLessThan(start)
  await expect(shown).toHaveAttribute("src", src!)
  await dialog.getByRole("button", { name: "Close" }).focus()
  await page.keyboard.press("ArrowLeft")
  await expect(shown).toHaveAttribute("src", (compared.before.full ?? compared.before).src)
})

test("a new screen shows one picture, marked New", async ({ page }) => {
  await page.goto("/changelog/1.63.0")
  const article = changeOf(page, brandNew.id)
  await expect(article.locator("figure")).toHaveCount(1)
  await expect(article.getByText("New · v1.63.0")).toBeVisible()
  await expect(article.getByRole("button", { name: "Overlay" })).toHaveCount(0)
})

const contentsLabels = [...latest.changes.map((change: any) => change.title), "Improvements (8)", "Fixes (12)"]
const topOf = (locator: Locator) => locator.evaluate((element) => element.getBoundingClientRect().top)

test("contents: always beside the page on a wide screen, and it says what is being read", async ({ page }) => {
  await page.goto("/changelog/1.63.0", { waitUntil: "networkidle" })
  const contents = page.getByRole("navigation", { name: "On this page" })
  const current = contents.locator("[aria-current]")
  await expect(contents.getByRole("link")).toHaveText(contentsLabels)
  await expect(page.getByRole("button", { name: "On this page" })).toBeHidden()
  await expect(current).toHaveCount(0)

  for (const width of [1400, 1440, 1728]) {
    await page.setViewportSize({ width, height: 900 })
    const [list, main] = await Promise.all([contents.boundingBox(), page.locator("main").boundingBox()])
    expect(list!.x, `${width}`).toBeGreaterThan(main!.x + main!.width)
    expect(list!.x + list!.width, `${width}`).toBeLessThanOrEqual(width)
    for (const change of latest.changes) {
      await contents.getByRole("link", { name: change.title }).click()
      await expect(current).toHaveText([change.title])
      const top = await topOf(changeOf(page, change.id))
      expect(top).toBeGreaterThanOrEqual(0)
      expect(top).toBeLessThan(140)
    }
    await page.screenshot({ path: `seo-results/screens/changelog-contents-${width}.png` })
  }

  // The two lists stand side by side, so both are being read.
  await contents.getByRole("link", { name: "Improvements (8)" }).click()
  await expect(current).toHaveText(["Improvements (8)", "Fixes (12)"])
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(current).toHaveCount(0)
})

test("contents: every release with pictures has its titles there, also one the fixtures do not know yet", async ({ page }) => {
  const saved = JSON.parse(readFileSync(path.join(__dirname, "fixtures/changelogs.json"), "utf8"))
  const isSaved = (version: string) => saved.some((row: any) => row.version === `v${version}`)
  const added = released.filter((release) => !isSaved(release.version)).map((release, index) => ({ ...saved[0], id: 900 + index, version: `v${release.version}` }))
  try {
    writeFileSync(ADDED_RELEASES_FILE, JSON.stringify(added))
    for (const release of released) {
      await page.goto(`/changelog/${release.version}`)
      const links = page.getByRole("navigation", { name: "On this page" }).getByRole("link")
      const titles = release.changes.map((change: any) => change.title)
      expect((await links.allTextContents()).slice(0, titles.length), release.version).toEqual(titles)
      await page.screenshot({ path: `seo-results/screens/changelog-contents-of-${release.version}.png` })
    }
  } finally {
    rmSync(ADDED_RELEASES_FILE, { force: true })
  }
})

test("contents: in a low window the list follows what is being read", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 420 })
  await page.goto("/changelog/1.63.0", { waitUntil: "networkidle" })
  const contents = page.getByRole("navigation", { name: "On this page" })
  for (const id of ["fixes", latest.changes[0].id]) {
    await page.evaluate((target) => document.getElementById(target)!.scrollIntoView(), id)
    await expect(contents.locator(`a[href="#${id}"]`)).toHaveAttribute("aria-current", "location")
    await expect(contents.locator(`a[href="#${id}"]`)).toBeInViewport({ ratio: 0.95 })
  }
})

for (const [width, height] of [[1399, 900], [1280, 800], [768, 900], [390, 844], [320, 568]]) {
  test(`contents: opened with a button where there is no room beside the page (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("/changelog/1.63.0", { waitUntil: "networkidle" })
    await expect(page.getByRole("navigation", { name: "On this page" })).toBeHidden()
    const opener = page.getByRole("button", { name: "On this page" })
    const dialog = page.getByRole("dialog", { name: "On this page" })
    const target = latest.changes.at(-1)

    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), latest.changes[1].id)
    await page.screenshot({ path: `seo-results/screens/changelog-contents-button-${width}.png` })
    await opener.click()
    await expect(dialog.getByRole("link")).toHaveText(contentsLabels)
    await expect(dialog.locator("[aria-current]")).toHaveText([latest.changes[1].title])
    await page.screenshot({ path: `seo-results/screens/changelog-contents-open-${width}.png` })
    for (const link of await dialog.getByRole("link").all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await dialog.getByRole("link", { name: target.title }).click()
    await expect(page.locator("dialog")).toHaveCount(0)
    await expect.poll(() => topOf(changeOf(page, target.id))).toBeLessThan(140)
    expect(await topOf(changeOf(page, target.id))).toBeGreaterThanOrEqual(0)

    await opener.press("Enter")
    await page.keyboard.press("Escape")
    await expect(page.locator("dialog")).toHaveCount(0)
    await expect(opener).toBeFocused()
    await opener.click()
    await page.mouse.click(5, 5)
    await expect(page.locator("dialog")).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.screenshot({ path: `seo-results/screens/changelog-contents-end-${width}.png` })
  })
}

test("a release without pictures is words only, and an unknown one is 404", async ({ page, request }) => {
  await page.goto("/changelog/1.61.1")
  await expect(page.locator("h1")).toHaveText("Chats from other Macs keep up on slow connections")
  await expect(page.getByRole("heading", { name: "What changed on screen" })).toHaveCount(0)
  await expect(page.getByTestId("screen-change")).toHaveCount(0)
  await expect(page.getByText("On this page")).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Improvements" })).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Fixes (1)" })).toBeVisible()

  for (const wrong of ["9.9.9", "latest", "1.63"]) expect((await request.get(`/changelog/${wrong}`)).status(), wrong).toBe(404)
  const withV = await request.get("/changelog/v1.63.0", { maxRedirects: 0 })
  expect(withV.status()).toBe(308)
  expect(withV.headers().location).toBe("/changelog/1.63.0")
})

test("a release added while the site runs is there at once, also at an address that was 404 before", async ({ request }) => {
  const added = "9.8.7"
  const [row] = JSON.parse(readFileSync(path.join(__dirname, "fixtures/changelogs.json"), "utf8"))
  rmSync(ADDED_RELEASES_FILE, { force: true })
  expect((await request.get(`/changelog/${added}`)).status()).toBe(404)
  try {
    writeFileSync(ADDED_RELEASES_FILE, JSON.stringify([{ ...row, id: 987, version: `v${added}`, title: "Added while it runs" }]))
    const page = await request.get(`/changelog/${added}`)
    expect(page.status()).toBe(200)
    expect(await page.text()).toContain("Added while it runs")
    expect(await (await request.get("/changelog/1.63.0")).text()).toContain(`/changelog/${added}`)
  } finally {
    rmSync(ADDED_RELEASES_FILE, { force: true })
  }
  expect((await request.get(`/changelog/${added}`)).status()).toBe(404)
})

test("the sitemap leaves out a release that has pictures but is not in the changelog yet", () => {
  const withPictures = [{ version: "1.64.0" }, { version: "1.63.0" }, { version: "1.1.1" }]
  expect(onlySaved(withPictures, ["v1.63.0", "1.1.1"]).map((release) => release.version)).toEqual(["1.63.0", "1.1.1"])
  expect(onlySaved(withPictures, [])).toEqual([])
})

test("a wrong release file or a missing picture stops the build", () => {
  const copy = mkdtempSync(path.join(os.tmpdir(), "changelog-shots-"))
  const check = () => spawnSync(process.execPath, [path.join(root, "scripts/changelog-shots/check.mjs"), copy], { encoding: "utf8" })
  try {
    cpSync(contentDir, path.join(copy, "content/changelog"), { recursive: true })
    cpSync(path.join(root, "public/changelog"), path.join(copy, "public/changelog"), { recursive: true })
    expect(check().status).toBe(0)

    rmSync(path.join(copy, "public", compared.after.src))
    expect(check().stderr).toContain("no such picture")

    const wrong = structuredClone(latest)
    delete wrong.changes[0].title
    writeFileSync(path.join(copy, "content/changelog/1.63.0.json"), JSON.stringify(wrong))
    const result = check()
    expect(result.status).toBe(1)
    expect(result.stderr).toContain(`changes.${wrong.changes[0].id}.title: is missing`)

    const taken = structuredClone(latest)
    taken.changes[0].id = "fixes"
    writeFileSync(path.join(copy, "content/changelog/1.63.0.json"), JSON.stringify(taken))
    expect(check().stderr).toContain("changes.fixes.id: the page uses this id itself")
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
})
