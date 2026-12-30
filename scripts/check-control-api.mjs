#!/usr/bin/env node
// Does /docs/ai-control-api list every REST route and MCP tool the app has?
//
//   node scripts/check-control-api.mjs [--app <CLImanger repo>] [--ref <tag, branch or commit>]
//
//   --app  the app's git repository (default: ../CLImanger beside this one, then ~/Downloads/CLImanger)
//   --ref  the version to compare against, for example v1.64.0 (default: the newest v* tag)
//
// It reads the app's code at that ref with `git show`, so nothing is checked out and nothing in the app repo changes.
// Exit: 0 same · 1 different (what is missing or left over is printed) · 2 usage, or the app's code could not be read
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const SERVER_FILE = "src/main/ControlApiServer.ts"
const MCP_FILE = "src/main/controlApiMcp.ts"
// A reading that finds far fewer than this is a broken reading, not a small API.
const FEWEST_ROUTES = 100
const FEWEST_TOOLS = 80

// Left off the page on purpose, each with its reason. One the app no longer has is reported, so this list cannot rot.
export const LEFT_OUT = {
  "POST /v1/host-catalog": "between Macs only: they exchange their session lists",
  "POST /v1/notice-copies": "between Macs only: which notices a Mac should have",
  "POST /v1/notice-copies/:notice": "between Macs only: one notice, copied",
  "POST /v1/sessions/:id/memo": "only another Mac's app writes a memo here; a direct call is refused",
  "POST /v1/sessions/:id/size": "only another Mac's window asks for its size; a direct call is refused",
  "POST /v1/inbox/read": "another Mac reports what was read there; one request is POST /v1/inbox/:id/read",
  "POST /v1/crons/:cron/open": "another Mac shows the session of a run",
  "POST /v1/hook-copies": "between Macs only: the hooks one Mac shares with another",
  "POST /v1/plugin-installs": "between Macs only: a plugin approved on one Mac is installed on the others",
  "POST /v1/sessions/:id/api-inputs": "between Macs only: another Mac tells the one running the session what the API typed",
  "GET /v1/sessions/:id/api-inputs": "another Mac tells the API's messages from the person's",
}

export function routesInCode(source) {
  const constants = new Map([...source.matchAll(/^(?:export )?const ([A-Z][A-Z0-9_]*)\s*=\s*'(\/[^']*)'/gm)].map((m) => [m[1], m[2]]))
  const routes = new Set()
  const unread = []
  for (const m of source.matchAll(/\broute\(\s*'([A-Z]+)'\s*,\s*(?:'([^']+)'|([A-Za-z_][\w.]*))/g)) {
    const path = m[2] ?? constants.get(m[3])
    if (path) routes.add(`${m[1]} ${path}`)
    else unread.push(`${m[1]} ${m[3]}`)
  }
  for (const [name, path] of constants) {
    if (!name.endsWith("_ROUTE")) continue
    if (![...routes].some((route) => route.endsWith(` ${path}`))) routes.add(`POST ${path}`)
  }
  if (/HOST_API_PATTERN\s*=/.test(source)) routes.add("ANY /v1/hosts/:host/api/<path>")
  return { routes, unread }
}

export function toolsInCode(source) {
  return new Set([...source.matchAll(/^ {8}name: '([a-z][a-z0-9_]*)'/gm)].map((m) => m[1]))
}

export function routesOnPage(source) {
  const routes = new Set()
  const entry = /method:\s*"([A-Z]+)",\s*path:\s*"([^"]+)"/g
  const entries = [...source.matchAll(entry)]
  entries.forEach((m, index) => {
    routes.add(`${m[1]} ${m[2]}`)
    const until = entries[index + 1]?.index ?? source.length
    if (/alsoPost:\s*true/.test(source.slice(m.index, until))) routes.add(`POST ${m[2]}`)
  })
  return routes
}

export function toolsOnPage(source) {
  return new Set([...source.matchAll(/\{ name: "([a-z][a-z0-9_]*)"/g)].map((m) => m[1]))
}

const without = (all, some) => [...all].filter((one) => !some.has(one)).sort()

export function compare({ code, page, leftOut = LEFT_OUT }) {
  const skipped = new Set(Object.keys(leftOut))
  return {
    missingRoutes: without(code.routes, page.routes).filter((route) => !skipped.has(route)),
    extraRoutes: without(page.routes, code.routes),
    missingTools: without(code.tools, page.tools),
    extraTools: without(page.tools, code.tools),
    staleLeftOut: without(skipped, code.routes),
    bothWays: [...skipped].filter((route) => page.routes.has(route)).sort(),
  }
}

function fail(message) {
  console.error(message)
  process.exit(2)
}

function option(name) {
  const index = process.argv.indexOf(`--${name}`)
  if (index === -1) return undefined
  const value = process.argv[index + 1]
  if (!value || value.startsWith("--")) fail(`--${name} needs a value`)
  return value
}

function main() {
  const known = new Set(["--app", "--ref"])
  const args = process.argv.slice(2)
  const stray = args.filter((arg, index) => !known.has(arg) && !known.has(args[index - 1]))
  if (stray.length) fail(`usage: node scripts/check-control-api.mjs [--app <CLImanger repo>] [--ref v1.64.0]\nnot understood: ${stray.join(" ")}`)

  const site = join(dirname(fileURLToPath(import.meta.url)), "..")
  const app = option("app") ?? [resolve(site, "../CLImanger"), join(homedir(), "Downloads/CLImanger")].find((path) => existsSync(path))
  if (!app) fail("The app's repository was not found. Pass --app <path>.")
  const git = (...command) => {
    try {
      return execFileSync("git", ["-C", app, ...command], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] })
    } catch (error) {
      return fail(`git ${command.join(" ")} failed in ${app}\n${String(error.stderr ?? error.message).trim()}`)
    }
  }
  const ref = option("ref") ?? git("tag", "--list", "v*", "--sort=-v:refname").split("\n")[0]
  if (!ref) fail("No version tag there. Pass --ref <tag, branch or commit>.")

  const { routes, unread } = routesInCode(git("show", `${ref}:${SERVER_FILE}`))
  const code = { routes, tools: toolsInCode(git("show", `${ref}:${MCP_FILE}`)) }
  if (unread.length) fail(`These routes could not be read from ${SERVER_FILE}: ${unread.join(", ")}`)
  if (code.routes.size < FEWEST_ROUTES || code.tools.size < FEWEST_TOOLS) {
    fail(`Only ${code.routes.size} routes and ${code.tools.size} tools were found at ${ref}: the app's code is written another way now. Fix this script.`)
  }
  const pageFile = (name) => readFileSync(join(site, "app/docs/ai-control-api", name), "utf8")
  const page = { routes: routesOnPage(pageFile("endpoints.ts")), tools: toolsOnPage(pageFile("tools.ts")) }

  const result = compare({ code, page })
  console.log(`app ${ref} — ${code.routes.size} REST routes, ${code.tools.size} MCP tools`)
  console.log(`page — ${page.routes.size} REST routes, ${page.tools.size} MCP tools, ${Object.keys(LEFT_OUT).length} left out on purpose`)
  const report = (title, list) => list.length && console.log(`\n${title}:\n  ${list.join("\n  ")}`)
  report("REST routes missing on the page", result.missingRoutes)
  report("REST routes on the page that the app does not have", result.extraRoutes)
  report("MCP tools missing on the page", result.missingTools)
  report("MCP tools on the page that the app does not have", result.extraTools)
  report("Left out on purpose, but the app no longer has them", result.staleLeftOut)
  report("Left out on purpose, but on the page", result.bothWays)
  const different = Object.values(result).some((list) => list.length)
  console.log(different ? "\nDIFFERENT" : "\nOK — nothing missing")
  process.exit(different ? 1 : 0)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main()
