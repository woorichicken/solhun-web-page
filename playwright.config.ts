import path from "node:path"
import { defineConfig } from "@playwright/test"

const fakeDatabase = path.join(__dirname, "tests/seo/fake-changelog-db.cjs")
export const ADDED_RELEASES_FILE = path.join(__dirname, "seo-results/added-releases.json")

export const TEST_ADMIN_KEY = "seo-test-admin-key"

export default defineConfig({
  testDir: "./tests/seo",
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: [["list"], ["json", { outputFile: "seo-results/playwright.json" }]],
  outputDir: "seo-results/test-results",
  use: { baseURL: "http://127.0.0.1:3417", viewport: { width: 1440, height: 1000 } },
  webServer: {
    command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3417",
    url: "http://127.0.0.1:3417",
    reuseExistingServer: false,
    timeout: 60_000,
    env: { DATABASE_URL: "postgresql://test:test@db.changelog.test/test", NODE_OPTIONS: `--require "${fakeDatabase}"`, ADDED_RELEASES_FILE, ADMIN_API_KEY: TEST_ADMIN_KEY },
  },
})
