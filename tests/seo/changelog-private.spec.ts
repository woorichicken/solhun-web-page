import { expect, test } from "@playwright/test"

const names = ["Harriets-Mac-mini", "harriet", "northwind-ledger"]

async function kindsIn(text: string): Promise<string[]> {
  const { privateKindsIn } = await import("../../scripts/changelog-shots/private.mjs")
  return privateKindsIn(text, names)
}

test("pictures with a real name, folder, address or key are stopped, however the words were read", async () => {
  expect(await kindsIn("payments-api · Webhook retries · demo@example.com · /private/tmp/acme-shots/projects")).toEqual([])
  expect(await kindsIn("signed in as Harriet")).toHaveLength(1)
  expect(await kindsIn("harriets—Mac mini")).toHaveLength(1)
  expect(await kindsIn("open north wind-1edger now")).toHaveLength(1)
  expect(await kindsIn("cd /Users/someone/work")).toEqual(["a home folder"])
  expect(await kindsIn("write to someone@company.com")).toEqual(["a mail address"])
  expect(await kindsIn(`token ghp_${"a".repeat(36)}`)).toEqual(["a key or token"])
})

test("a refusal does not repeat the private words", async () => {
  expect((await kindsIn("Harriets-Mac-mini, cd /Users/harriet, harriet@company.com")).join(" ")).not.toMatch(/harriet|company/i)
})
