import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"
import { TEST_ADMIN_KEY } from "../../playwright.config"

const RETIRED_PATHS = ["/roadmap", "/feedback"]
const LINK_TO_RETIRED_PATH = /href="(?:https:\/\/climanager\.solhun\.com)?\/(?:roadmap|feedback)(?:[/?#][^"]*)?"/
const ADMIN_FEEDBACK_WORKER = "app/admin/feedback/page"

test("the old roadmap and feedback addresses go to the home page for now", async ({ request }) => {
  for (const path of RETIRED_PATHS) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(307)
    expect(new URL(response.headers().location, "http://127.0.0.1:3417").pathname, path).toBe("/")
  }
})

test("no public page, sitemap entry or llms line points at the roadmap or feedback page", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname)
  expect(paths.length).toBeGreaterThan(0)
  for (const path of RETIRED_PATHS) expect(paths).not.toContain(path)
  for (const path of paths) {
    const html = await (await request.get(path)).text()
    expect(html, path).toContain('href="/changelog"')
    expect(LINK_TO_RETIRED_PATH.exec(html)?.[0], path).toBeUndefined()
  }
  expect(await (await request.get("/llms.txt")).text()).not.toMatch(/roadmap|\/feedback/i)
  expect(await (await request.get("/")).text()).not.toMatch(/roadmap/i)
})

test("the header and footer have no community links at desktop and mobile widths", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/")
  await page.getByRole("button", { name: "Resources" }).first().hover()
  await expect(page.getByRole("link", { name: "Changelog", exact: true }).first()).toBeVisible()
  await expect(page.getByRole("button", { name: "Compare" }).first()).toBeVisible()
  await expect(page.getByRole("button", { name: "Community" })).toHaveCount(0)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.getByRole("button", { name: "Open menu" }).click()
  const mobileMenu = page.locator("#mobile-nav")
  await expect(mobileMenu.getByRole("button", { name: "Resources" })).toBeVisible()
  await expect(mobileMenu.getByRole("button", { name: "Community" })).toHaveCount(0)
  for (const name of ["Roadmap", "Feedback"]) await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0)
})

test("the only server action left is the admin one", () => {
  const manifest = JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8"))
  const actions = Object.values<{ workers: Record<string, unknown> }>({ ...manifest.node, ...manifest.edge })
  expect(actions.map((action) => Object.keys(action.workers))).toEqual([[ADMIN_FEEDBACK_WORKER]])
})

test("deleting feedback needs the admin key, whichever address the action is sent to", async ({ request }) => {
  const manifest = JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8"))
  const [action] = Object.keys({ ...manifest.node, ...manifest.edge })
  const remove = async (path: string, args: unknown[]) => {
    const response = await request.post(path, {
      headers: { "Next-Action": action, "Content-Type": "text/plain;charset=UTF-8", Accept: "text/x-component" },
      data: JSON.stringify(args),
    })
    return response.text()
  }
  for (const args of [[1], [1, ""], [1, "wrong"], [1, null], [1, { key: TEST_ADMIN_KEY }]]) {
    const answer = await remove("/admin/feedback", args)
    expect(answer, JSON.stringify(args)).toContain("Invalid API key.")
  }
  expect(await remove("/", [1, "wrong"])).not.toContain("success")
  // the fixture database refuses every delete: this answer means the request got past the key and reached it
  expect(await remove("/admin/feedback", [1, TEST_ADMIN_KEY])).toContain("Failed to delete feedback")
})
