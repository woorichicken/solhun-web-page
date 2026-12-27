import { expect, test } from "@playwright/test"
import { ENDPOINT_GROUPS } from "../../app/docs/ai-control-api/endpoints"
import { TOOLS_BY_GROUP } from "../../app/docs/ai-control-api/tools"

const PAGE = "/docs/ai-control-api"

test("the folded reference is in the page text before anything is opened", async ({ request }) => {
  const html = (await (await request.get(PAGE)).text()).replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")
  const names = [...ENDPOINT_GROUPS.flatMap((group) => group.endpoints.map((endpoint) => endpoint.path)), ...Object.values(TOOLS_BY_GROUP).flat().map((tool) => tool.name)]
  expect(names.filter((name) => !html.includes(`>${name}</code>`))).toEqual([])
})

test("the reference starts folded and one button opens all of it", async ({ page }) => {
  await page.goto(PAGE)
  const groups = page.locator("details[data-reference-group]")
  const total = await groups.count()
  expect(total).toBeGreaterThan(10)
  await expect(page.locator("details[data-reference-group][open]")).toHaveCount(0)
  await page.getByRole("button", { name: "Open all" }).click()
  await expect(page.locator("details[data-reference-group][open]")).toHaveCount(total)
})

test("a link into a folded group opens that group only", async ({ page }) => {
  await page.goto(`${PAGE}#ref-sessions`)
  await expect(page.locator("details#ref-sessions")).toHaveAttribute("open", "")
  await expect(page.locator("details[data-reference-group][open]")).toHaveCount(1)
  await expect(page.locator("details#ref-sessions")).toBeInViewport()
})

test("the page does not scroll sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(PAGE)
  await page.getByRole("button", { name: "Open all" }).click()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

for (const width of [1280, 390]) {
  test(`text hooks, bot copies and Mac removal link to the right reference at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(PAGE)
    for (const id of ["hooks", "bots", "hosts"]) {
      const section = page.locator(`section#${id}`)
      const toc = page.getByTestId(width === 390 ? "docs-toc-mobile" : "docs-sidebar")
      if (width === 390) await toc.locator("summary").click()
      const link = toc.locator(`a[href="#${id}"]`)
      await link.click()
      await expect(link).toHaveAttribute("aria-current", "location")
      await expect(section.getByRole("heading")).toBeInViewport()
      const clip = await section.evaluate((el) => {
        const { top, height } = el.getBoundingClientRect()
        return { x: 0, y: Math.floor(top + window.scrollY) - 16, width: window.innerWidth, height: Math.ceil(height) + 32 }
      })
      await page.screenshot({ path: `seo-results/screens/api-${id}-${width}.png`, fullPage: true, clip })
      if (id === "hooks") expect(await section.locator("pre").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await section.locator(`a[href="#ref-${id}"]`).click()
      const group = page.locator(`details#ref-${id}`)
      await expect(group).toHaveAttribute("open", "")
      await expect(group.locator("summary")).toBeInViewport()
      if (id === "hooks") {
        await expect(group.locator("summary")).toContainText("5 tools · 6 routes")
        await expect(group.locator("tr").filter({ hasText: "PATCH" })).toContainText("POST works too")
        await expect(group.getByText("undo_hook", { exact: true })).toBeVisible()
      } else if (id === "bots") {
        await expect(group.locator("tr").filter({ hasText: "bot_copies" })).toContainText("mac and name")
        await expect(group.getByText("/v1/bot-copies", { exact: true })).toBeVisible()
        await expect(group.getByText("/v1/bot-copies/:mac/:name", { exact: true })).toBeVisible()
      } else {
        await expect(section).toContainText("Removal has no undo")
        await expect(group.locator("tr").filter({ hasText: "group_remove_mac" })).toContainText("dry_run: true")
        await expect(group.getByText("/v1/group/macs/:mac/removal", { exact: true })).toBeVisible()
      }
    }
  })
}
