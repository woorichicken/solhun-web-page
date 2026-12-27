import { expect, test } from "@playwright/test"

const PHONES = [
  { width: 390, height: 844 },
  { width: 390, height: 664 },
  { width: 344, height: 600 },
  { width: 320, height: 480 },
]

for (const phone of PHONES) {
  test(`every link of the open mobile menu can be reached at ${phone.width}x${phone.height}`, async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto("/privacy")
    await page.getByRole("button", { name: "Open menu" }).click()
    const menu = page.locator("#mobile-nav")
    await menu.getByRole("button", { name: "Resources" }).click()

    const lastLinks = [
      menu.getByRole("link", { name: "Changelog", exact: true }),
      menu.getByRole("button", { name: "Compare" }),
      menu.getByRole("link", { name: /GitHub/ }),
      menu.getByRole("link", { name: /Intel/ }),
    ]
    for (const link of lastLinks) {
      await link.scrollIntoViewIfNeeded()
      await link.click({ trial: true, timeout: 3_000 })
      await expect(link).toBeInViewport({ ratio: 0.95 })
    }
  })
}
