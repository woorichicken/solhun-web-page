import { expect, test } from "@playwright/test"
import { mkdirSync, readdirSync, writeFileSync } from "node:fs"
import { guides } from "../../lib/guides"
import { onlySaved } from "../../lib/release-version"
import savedReleases from "./fixtures/changelogs.json"

const origin = "https://climanager.solhun.com"
const userDocs = [
  { path: "/docs/bots", title: "Bots" },
  { path: "/docs/your-macs", title: "Your Macs" },
]
const releasesWithPictures = readdirSync("content/changelog").filter((name) => name.endsWith(".json")).map((name) => ({ version: name.replace(/\.json$/, "") }))
// The pictures of a new release come before the fixtures know it.
const releasesInSitemap = onlySaved(releasesWithPictures, savedReleases.map((release) => release.version)).map((release) => release.version)
const canonicalPath = (value: string) => new URL(value).pathname.replace(/\/$/, "") || "/"
const extract = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1])

function meta(html: string, key: string) {
  const tag = [...html.matchAll(/<meta\s[^>]*>/g)].find(([value]) => value.includes(`="${key}"`))?.[0]
  return tag?.match(/content="([^"]*)"/)?.[1]
}

test("all sitemap pages render distinct metadata and valid structured data without JavaScript", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml")
  expect(sitemap.status()).toBe(200)
  const urls = extract(await sitemap.text(), /<loc>([^<]+)<\/loc>/g)
  expect(urls).toHaveLength(20 + userDocs.length + releasesInSitemap.length)
  for (const doc of userDocs) expect(urls).toContain(origin + doc.path)
  for (const version of releasesInSitemap) expect(urls).toContain(`${origin}/changelog/${version}`)
  expect(new Set(urls).size).toBe(urls.length)
  const titles = new Set<string>()
  const rows = []
  for (const url of urls) {
    expect(new URL(url).origin).toBe(origin)
    const route = canonicalPath(url)
    const response = await request.get(route)
    expect(response.status(), route).toBe(200)
    const html = await response.text()
    const title = extract(html, /<title>(.*?)<\/title>/g)
    expect(title, route).toHaveLength(1)
    expect(titles.has(title[0]), route).toBe(false)
    titles.add(title[0])
    expect(meta(html, "description"), route).toBeTruthy()
    expect(meta(html, "robots"), route).not.toContain("noindex")
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    expect(canonical, route).toBeTruthy()
    expect(canonicalPath(canonical!), route).toBe(route)
    expect(new URL(canonical!).origin).toBe(origin)
    expect(canonicalPath(meta(html, "og:url")!), route).toBe(route)
    expect(meta(html, "og:title"), route).toBeTruthy()
    expect(meta(html, "twitter:title"), route).toBeTruthy()
    if (route !== "/") {
      expect(meta(html, "og:title"), route).not.toContain("All Your CLI Agents in One Place")
      expect(meta(html, "twitter:title"), route).not.toContain("All Your CLI Agents in One Place")
    }
    expect(extract(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/g), route).toHaveLength(1)
    expect(html, route).not.toContain('href="https://fonts.googleapis.com/')
    const jsonld = extract(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).flatMap((raw) => JSON.parse(raw))
    const doc = userDocs.find((entry) => entry.path === route)
    if (doc) {
      expect(meta(html, "og:title")).toBe(`${doc.title} | CLI Manager`)
      expect(meta(html, "twitter:title")).toBe(meta(html, "og:title"))
      expect(jsonld).toContainEqual(expect.objectContaining({ "@type": "TechArticle", headline: doc.title, url }))
      expect(jsonld.find((entry) => entry["@type"] === "BreadcrumbList")?.itemListElement.at(-1).item).toBe(url)
    }
    if (route.startsWith("/changelog/")) {
      expect(meta(html, "og:image"), route).toBe(`${origin}${route}/og.jpg`)
      expect((await request.get(`${route}/og.jpg`)).status(), route).toBe(200)
      expect(jsonld.some((entry) => entry["@type"] === "BreadcrumbList"), route).toBe(true)
    }
    if (route.startsWith("/guides/")) {
      expect(jsonld.some((entry) => entry["@type"] === "TechArticle"), route).toBe(true)
      expect(html).toContain("Related guides")
    }
    rows.push({ route, title: title[0], canonical, ogTitle: meta(html, "og:title"), twitterTitle: meta(html, "twitter:title"), htmlBytes: Buffer.byteLength(html), schemas: jsonld.map((entry) => entry["@type"]) })
  }
  mkdirSync("seo-results", { recursive: true })
  writeFileSync("seo-results/metadata.json", JSON.stringify(rows, null, 2))
  const robots = await (await request.get("/robots.txt")).text()
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`)
  expect(robots).toContain("Disallow: /admin/")
  const llms = await (await request.get("/llms.txt")).text()
  expect(Buffer.byteLength(llms)).toBeLessThan(10_240)
  for (const guide of guides) expect(llms).toContain(`${origin}/guides/${guide.slug}`)
  for (const doc of userDocs) expect(llms).toContain(origin + doc.path)
  expect(llms).not.toContain("no external data transmission")
  for (const path of ["/admin/feedback", "/admin/roadmap", "/admin/changelog"]) {
    const html = await (await request.get(path)).text()
    expect(meta(html, "robots"), path).toContain("noindex")
  }
  expect((await request.get("/guides/not-a-real-guide")).status()).toBe(404)
})

test("changed pages are usable at desktop and mobile widths", async ({ page }) => {
  mkdirSync("seo-results/screens", { recursive: true })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const routes = ["/", "/docs", "/compare/antigravity-cursor", "/guides", ...guides.map((guide) => `/guides/${guide.slug}`)]
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    for (const route of routes) {
      await page.goto(route, { waitUntil: "networkidle" })
      await expect(page.locator("h1")).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), route).toBe(true)
      const broken = await page.locator("img").evaluateAll((images) => images.filter((image): image is HTMLImageElement => image instanceof HTMLImageElement && image.complete && image.naturalWidth === 0).map((image) => image.src))
      expect(broken, route).toEqual([])
      const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "--")
      await page.screenshot({ path: `seo-results/screens/${name}-${width}.png`, fullPage: true })
    }
  }
  expect(errors).toEqual([])
  await page.goto("/guides")
  await page.locator('main a[href="/guides/git-worktrees"]').first().click()
  await expect(page).toHaveURL(/\/guides\/git-worktrees$/)
  await expect(page.locator("h1")).toContainText("worktrees")
  await page.goto("/")
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined")
})

for (const width of [1280, 390]) {
  test(`read the user guides and follow their contents at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto("/docs")
    for (const doc of userDocs) {
      await expect(page.locator(`section[aria-labelledby="guides-heading"] a[href="${doc.path}"]`)).toBeVisible()
    }
    for (const doc of userDocs) {
      if (width === 390) {
        await page.getByRole("button", { name: "Open menu" }).click()
        const menu = page.locator("#mobile-nav")
        await menu.getByRole("button", { name: "Resources" }).click()
        await expect(menu.getByRole("link", { name: "Changelog" })).toBeInViewport({ ratio: 1 })
        await menu.getByRole("link", { name: doc.title, exact: true }).click()
      } else {
        const nav = doc.path === "/docs/bots" ? page.locator('section[aria-labelledby="guides-heading"]') : page.getByTestId("docs-sidebar")
        await nav.locator(`a[href="${doc.path}"]`).click()
      }
      await expect(page.locator("h1")).toHaveText(doc.title)
      const article = page.locator("article")
      if (doc.path === "/docs/bots") {
        const memory = article.locator("#memory")
        await expect(memory).toContainText("read-only copies")
        await expect(memory.getByRole("link", { name: "Mac group" })).toHaveAttribute("href", "/docs/your-macs#group")
      } else if (doc.path === "/docs/your-macs") {
        const sessions = article.locator("#sessions")
        await expect(sessions).toContainText("Quit, Keep 2 Sessions Running")
        await expect(sessions).toContainText("Keep Running in Background")
      }
      expect(await article.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      const height = await article.evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom + window.scrollY))
      await page.screenshot({
        path: `seo-results/screens/${doc.path.slice(1).replace("/", "--")}-${width}.png`,
        fullPage: true,
        clip: { x: 0, y: 0, width, height: height + 32 },
      })
      const toc = page.getByTestId(width === 390 ? "docs-toc-mobile" : "docs-sidebar")
      if (width === 390) await toc.locator("summary").click()
      const links = toc.locator('a[href^="#"]')
      const ids = await article.locator("section").evaluateAll((sections) => sections.map((section) => "#" + section.id))
      expect(ids.length).toBeGreaterThan(0)
      expect(await links.evaluateAll((items) => items.map((item) => item.getAttribute("href")))).toEqual(ids)
      await links.last().click()
      await expect(article.locator("section").last()).toBeInViewport()
    }
  })

  test(`read the phone instructions in both languages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto("/docs/remote-hosts?lang=en")
    const limits = page.locator("#limits")
    for (const [language, label, text] of [["en", "EN", "only on the Mac"], ["ko", "한국어", "Mac에서만"]]) {
      await page.getByRole("button", { name: label, exact: true }).click()
      const stars = limits.getByRole("listitem").filter({ hasText: "Starred" })
      await expect(stars).toContainText(text)
      expect(await limits.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      const clip = await limits.evaluate((el) => {
        const { top, height } = el.getBoundingClientRect()
        return { x: 0, y: Math.floor(top + window.scrollY) - 16, width: window.innerWidth, height: Math.ceil(height) + 32 }
      })
      await page.screenshot({ path: `seo-results/screens/docs--remote-hosts-limits-${language}-${width}.png`, fullPage: true, clip })
    }
  })
}

test("production analytics queues one initial page view, one navigation and a real download click", async ({ page, context }) => {
  await context.route(`${origin}/**`, async (route) => {
    const url = new URL(route.request().url())
    const requestHeaders = { ...route.request().headers() }
    delete requestHeaders.host
    const response = await fetch(`http://127.0.0.1:3417${url.pathname}${url.search}`, { headers: requestHeaders })
    const headers = Object.fromEntries(response.headers.entries())
    delete headers["content-encoding"]
    delete headers["content-length"]
    await route.fulfill({ status: response.status, headers, body: Buffer.from(await response.arrayBuffer()) })
  })
  await context.route("**/_vercel/insights/**", (route) => route.fulfill({ contentType: "application/javascript", body: "" }))
  await context.route("https://www.googletagmanager.com/**", (route) => route.fulfill({ contentType: "application/javascript", body: "" }))
  await context.route(/https:\/\/[^/]*google-analytics.com\//, (route) => route.abort())
  await context.route("https://pub-dc249db286af4c1991fedf690157891d.r2.dev/**", (route) => route.fulfill({ body: "test download", contentType: "application/octet-stream" }))
  await page.goto(`${origin}/?utm_source=review&utm_medium=referral&utm_campaign=seo-check&private_test=do-not-send`)
  await expect.poll(() => page.evaluate(() => (window.dataLayer || []).map((item: any) => Array.from(item)).filter((item: any) => item[1] === "page_view").length)).toBe(1)
  await page.getByRole("button", { name: /^Download/ }).first().click()
  await page.locator('a[href$="-arm64.dmg"]:visible').first().click()
  await expect.poll(() => page.evaluate(() => (window.dataLayer || []).map((item: any) => Array.from(item)).filter((item: any) => item[1] === "download_click").length)).toBe(1)
  await page.getByRole("link", { name: "Workflow guides", exact: true }).last().click()
  await expect(page).toHaveURL(`${origin}/guides`)
  await expect.poll(() => page.evaluate(() => (window.dataLayer || []).map((item: any) => Array.from(item)).filter((item: any) => item[1] === "page_view").length)).toBe(2)
  const events = await page.evaluate(() => (window.dataLayer || []).map((item: any) => Array.from(item)))
  const settings = events.filter((entry: any) => entry[0] === "set")
  expect(settings.length).toBeGreaterThanOrEqual(2)
  expect(JSON.stringify(settings)).toContain("page_location")
  expect(JSON.stringify(events)).not.toContain("private_test")
  expect(JSON.stringify(events)).toContain("utm_campaign=seo-check")
  await page.unrouteAll({ behavior: "wait" })
  await context.unrouteAll({ behavior: "wait" })
  mkdirSync("seo-results", { recursive: true })
  writeFileSync("seo-results/analytics.json", JSON.stringify(events, null, 2))
})
