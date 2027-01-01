import type { Metadata } from "next"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import type React from "react"
import { SITE_URL } from "@/lib/site"
import { PageWrapper } from "../../../components/page-wrapper"
import { CodeCopyButton, SectionCopyButton } from "./copy-buttons"
import { DocsScreenshot } from "./docs-screenshot"
import { DocsMobileToc, DocsSidebar, type DocsNavGroup } from "./docs-sidebar"
import { ENDPOINT_GROUPS } from "./endpoints"
import { OpenAllGroupsButton, OpenLinkedGroup } from "./reference-groups"
import { TOOLS_BY_GROUP } from "./tools"

// What this page must match: CLImanger src/main (ControlApiServer.ts, controlApiMcp.ts, ControlApiService.ts) and
// docs/architecture/control-api.md. Last read against v1.68.0 (2026-12-30).
// Routes and tool names are compared by scripts/check-control-api.mjs --ref <version>; the sentences are not.

const PAGE_TITLE = "AI Control API"
const PAGE_DESCRIPTION =
  "Control CLI Manager from an agent or a script, over MCP or REST: open sessions you can watch, send prompts, read results, and use checklists, notices, bots, schedules and the Browser tab."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/ai-control-api" },
  openGraph: {
    type: "article",
    url: "/docs/ai-control-api",
    title: `${PAGE_TITLE} | CLI Manager`,
    description: PAGE_DESCRIPTION,
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/screenshots/ai-control-session.webp", width: 1920, height: 1200, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | CLI Manager`,
    description: PAGE_DESCRIPTION,
    images: ["/screenshots/ai-control-session.webp"],
  },
}

const PAGE_URL = `${SITE_URL}/docs/ai-control-api`

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Documentation", item: `${SITE_URL}/docs` },
    { "@type": "ListItem", position: 3, name: PAGE_TITLE, item: PAGE_URL },
  ],
}

const techArticleJsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  mainEntityOfPage: { "@type": "WebPage", "@id": PAGE_URL },
  inLanguage: "en",
  dateModified: "2026-12-30",
  author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  about: { "@type": "SoftwareApplication", name: "CLI Manager" },
}

const DEFAULT_PORT = 47821

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} data-copy-root="" className="flex flex-col gap-4 scroll-mt-24">
      <div className="flex items-start justify-between gap-3">
        <h2 id={`${id}-heading`} className="text-[#37322F] text-2xl sm:text-3xl font-semibold font-sans tracking-tight">
          {title}
        </h2>
        <SectionCopyButton title={title} />
      </div>
      {children}
    </section>
  )
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[#605A57] text-base leading-7 font-sans">{children}</p>
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="px-1.5 py-0.5 rounded bg-[#F0EEEC] text-[#37322F] text-[0.9em] font-mono">{children}</code>
}

function CodeBlock({ children }: { children: string }) {
  return (
    <div className="relative w-full">
      <pre className="w-full overflow-x-auto rounded-lg bg-[#1C1B1F] text-[#E7E5E4] text-[13px] leading-6 p-4 pt-12 font-mono">
        <code>{children}</code>
      </pre>
      <CodeCopyButton text={children} />
    </div>
  )
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-[rgba(55,50,47,0.12)]">
      <table className="w-full text-sm font-sans">
        <thead className="bg-[#F5F5F4] text-left text-[#37322F]">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="px-4 py-2.5 font-semibold whitespace-nowrap">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[#605A57]">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-[rgba(55,50,47,0.08)] align-top">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2.5 leading-6">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// What an agent or a script can do right away, and what stops for the person at the Mac. Every line was read in the app's code.
function Approval({ runs, asks }: { runs: React.ReactNode; asks: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-[rgba(55,50,47,0.12)] bg-[#FAF9F8] px-4 py-3 text-sm text-[#605A57] leading-6 font-sans">
      <p>
        <strong className="text-[#37322F]">Runs as soon as it is called:</strong> {runs}
      </p>
      <p>
        <strong className="text-[#37322F]">Only you:</strong> {asks}
      </p>
    </div>
  )
}

function Bullets({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc pl-6 flex flex-col gap-2 text-[#605A57] text-base leading-7 font-sans">{children}</ul>
}

function To({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <a href={`#${id}`} className="underline underline-offset-2 text-[#37322F]">
      {children}
    </a>
  )
}

function Tools({ names }: { names: string[] }) {
  return (
    <span className="flex flex-wrap gap-x-1.5 gap-y-1">
      {names.map((name) => (
        <Code key={name}>{name}</Code>
      ))}
    </span>
  )
}

const TOOL_COUNT = Object.values(TOOLS_BY_GROUP).reduce((sum, tools) => sum + tools.length, 0)

// One list for the sidebar (wide screens) and «On this page» (narrow ones).
// Links from elsewhere point at these ids: keep an id when its section gets another name.
const NAV_GROUPS: DocsNavGroup[] = [
  {
    label: "Get started",
    items: [
      { id: "overview", label: "What you can do with it" },
      { id: "enable", label: "On by default" },
      { id: "mcp", label: "Connect Claude Code (MCP)" },
      { id: "rest", label: "Use it without MCP (REST)" },
      { id: "skill", label: "Agent skill" },
      { id: "everyday", label: "Everyday calls" },
    ],
  },
  {
    label: "Drive sessions",
    items: [
      { id: "states", label: "Session states" },
      { id: "input", label: "Sending input" },
      { id: "workspaces", label: "Workspaces" },
      { id: "session-folders", label: "Session folders" },
      { id: "conversations", label: "Agent conversations" },
      { id: "fork", label: "Forking a conversation" },
    ],
  },
  {
    label: "Coordinate agents",
    items: [
      { id: "orchestrators", label: "Who is calling" },
      { id: "related", label: "Related sessions" },
      { id: "inbox", label: "Inbox" },
      { id: "notices", label: "Notices" },
      { id: "hooks", label: "Text hooks" },
      { id: "checklists", label: "Checklists" },
      { id: "bots", label: "Bots" },
      { id: "autocron", label: "Autocron" },
      { id: "loops", label: "Loops" },
    ],
  },
  {
    label: "The app and your Macs",
    items: [
      { id: "browser", label: "Browser tab" },
      { id: "plugins", label: "Plugins" },
      { id: "hosts", label: "Remote hosts and other Macs" },
      { id: "settings", label: "Settings" },
      { id: "resources", label: "Resources and usage" },
      { id: "queues", label: "Queues" },
    ],
  },
  {
    label: "Safety & reference",
    items: [
      { id: "safety", label: "Access and safety rules" },
      { id: "reference", label: "Full reference" },
      { id: "troubleshooting", label: "Troubleshooting" },
    ],
  },
]

const CURL_EXAMPLE = `# Address and token come from the discovery file the app writes while the API is on
URL=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.climanager/control-api.json')))['url'])")
TOKEN=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.climanager/control-api.json')))['token'])")
H=(-H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json')

curl -s "\${H[@]}" "$URL/v1/templates"                                   # templates you saved (may be empty)
ID=$(curl -s "\${H[@]}" -d "{\\"path\\":\\"$PWD\\",\\"command\\":\\"claude\\",\\"prompt\\":\\"fix the failing test\\"}" \\
     "$URL/v1/sessions" | python3 -c "import json,sys;print(json.load(sys.stdin)['session']['id'])")   # open
curl -s "\${H[@]}" -d '{"timeoutMs":300000}' "$URL/v1/sessions/$ID/wait"  # wait until it is idle
curl -s "\${H[@]}" -d '{"keys":["down","enter"]}' "$URL/v1/sessions/$ID/input"   # answer a question
curl -s "\${H[@]}" -X DELETE "$URL/v1/sessions/$ID"                      # close`

const CLIM_EXAMPLE = `node clim.mjs doctor                  # is the API on? (run this first)
node clim.mjs templates               # templates you saved (may be empty)

# Keep the id from open --json and use it for every later call
ID=$(node clim.mjs open ~/code/my-project --agent claude \\
     --name "AI: fix failing test" --prompt "fix the failing test" --json \\
     | node -pe 'JSON.parse(require("fs").readFileSync(0,"utf8")).session.id')

node clim.mjs wait "$ID" --timeout 300           # wait until idle, then print the screen
node clim.mjs send "$ID" --agent-only "now commit it" --wait 300
node clim.mjs send "$ID" --agent-only --file ./brief.md   # long instructions: send a file
node clim.mjs read "$ID" --tail --lines 120      # include scrollback
node clim.mjs send "$ID" --agent-only --keys down,enter   # answer a menu with keys
node clim.mjs release "$ID"                      # hand it to the user (keeps running)
node clim.mjs close "$ID"                        # kill it when you are done`

const CALLER_HEADER_EXAMPLE = `# Inside a CLI Manager terminal every process has its own session id
curl -s "\${H[@]}" -H "X-Caller-Session: $CLIMANAGER_SESSION_ID" ...

# Claude Code .mcp.json — send it with every MCP call
"headers": { "X-Caller-Session": "\${CLIMANAGER_SESSION_ID}" }`

// The 1.68 tab pictures are shared with /changelog/1.68.0 and are 1800x1600
const TAB_SHOT_WIDTH = 1800
const TAB_SHOT_HEIGHT = 1600

const INBOX_EXAMPLE = `curl -s "\${H[@]}" -H "X-Caller-Session: $CLIMANAGER_SESSION_ID" \\
     -d '{"kind":"login","text":"Sign in to the dashboard, then tell me","url":"https://example.com/login"}' \\
     "$URL/v1/inbox"`

const NOTICE_EXAMPLE = `curl -s "\${H[@]}" -d '{"text":"The staging database is read-only today.","to":{"roles":["work"]},"days":1}' \\
     "$URL/v1/notices"                                             # every work session, until tonight
curl -s "\${H[@]}" -X POST "$URL/v1/notices/$NOTICE_ID/release"      # end it early`

const CHECKLIST_EXAMPLE = `curl -s "\${H[@]}" -H "X-Caller-Session: $CLIMANAGER_SESSION_ID" \\
     -d '{"title":"v2.4 release","items":["Build","Publish"]}' "$URL/v1/checklists"        # a plan as a checklist
curl -s "\${H[@]}" -d '{"done":true}' "$URL/v1/checklists/v2.4%20release/items/1"            # check item 1
curl -s "\${H[@]}" -d '{"ask":{"text":"Publish now?","replies":["Yes","Wait"]}}' \\
     "$URL/v1/checklists/v2.4%20release/items/2"                                          # ask you about item 2`

const BOT_EXAMPLE = `curl -s "\${H[@]}" -d '{"name":"triage","soul":"You sort new issues and never close one yourself."}' "$URL/v1/bots"
curl -s "\${H[@]}" -d '{"prompt":"Sort the issues opened since yesterday"}' "$URL/v1/bots/triage/wake"`

const CRON_EXAMPLE = `curl -s "\${H[@]}" -d '{"name":"nightly triage","schedule":"0 2 * * *","mode":"new",
     "agent":"claude","cwd":"/Users/me/code/api","prompt":"triage new issues"}' "$URL/v1/crons"`

const BROWSER_EXAMPLE = `TAB=$(curl -s "\${H[@]}" -d '{"url":"http://localhost:3000"}' "$URL/v1/browser/tabs" \\
     | python3 -c "import json,sys;print(json.load(sys.stdin)['id'])")
curl -s "\${H[@]}" "$URL/v1/browser/tabs/$TAB/snapshot"                          # text, and elements as @e1, @e2 …
curl -s "\${H[@]}" -d '{"ref":"@e1"}' "$URL/v1/browser/tabs/$TAB/click"
curl -s "\${H[@]}" -X DELETE "$URL/v1/browser/tabs/$TAB/claim"                    # let go of the tab`

const HOST_EXAMPLE = `curl -s "\${H[@]}" "$URL/v1/hosts"
# Set HOST_ID to a listed id.
curl -s "\${H[@]}" \\
  "$URL/v1/sessions" \\
  -d '{
    "host": "'"$HOST_ID"'",
    "path": "'"$PWD"'",
    "command": "claude"
  }'

# List sessions on that Mac.
API="$URL/v1/hosts/$HOST_ID/api"
curl -s "\${H[@]}" \\
  "$API/v1/sessions?scope=all"`

const countOf = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`

function MethodBadge({ method }: { method: string }) {
  return <span className="font-mono text-xs font-semibold text-[#37322F]">{method}</span>
}

export default function AiControlApiPage() {
  return (
    <PageWrapper>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(techArticleJsonLd) }}
      />
      <OpenLinkedGroup />
      <div className="w-full max-w-[1060px] mx-auto px-4 md:px-8 pb-20 grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <DocsSidebar groups={NAV_GROUPS} />

        <article className="min-w-0 flex flex-col gap-12">
          <header className="pt-8 pb-8 border-b border-[rgba(55,50,47,0.12)] flex flex-col gap-4">
            <Link href="/docs" className="text-[#605A57] hover:text-[#37322F] text-sm font-sans w-fit">
              ← Docs
            </Link>
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#37322F]">AI Control API</h1>
            <p className="text-lg text-[#605A57] font-sans leading-8 max-w-2xl">
              Let an agent or a script work in CLI Manager the way you do — in terminals you can watch and step into.
            </p>
            <DocsMobileToc groups={NAV_GROUPS} />
          </header>

          {/* ───────── Get started ───────── */}

          <Section id="overview" title="What you can do with it">
            <Table
              head={["You want an agent to…", "Read"]}
              rows={[
                ["Connect to CLI Manager", <span key="l"><To id="mcp">Claude Code (MCP)</To> · <To id="rest">any script (REST)</To> · <To id="skill">agent skill</To></span>],
                ["Open a terminal, run Claude Code or Codex in it and read the result", <To key="l" id="everyday">Everyday calls</To>],
                ["Answer a question on another session's screen", <To key="l" id="input">Sending input</To>],
                ["Hand work to other sessions and keep the plan in view", <span key="l"><To id="checklists">Checklists</To> · <To id="related">Related sessions</To></span>],
                ["Ask you for a sign-in, a look or a decision", <span key="l"><To id="inbox">Inbox</To> · <To id="checklists">Checklists</To></span>],
                ["Tell every session one thing for a while", <To key="l" id="notices">Notices</To>],
                ["Keep instructions in Claude Code after compaction", <To key="l" id="hooks">Text hooks</To>],
                ["Keep a helper that remembers, or run work on a schedule", <span key="l"><To id="bots">Bots</To> · <To id="autocron">Autocron</To> · <To id="loops">Loops</To></span>],
                ["Try a web page and look at it", <To key="l" id="browser">Browser tab</To>],
                ["Work on another machine or another Mac", <To key="l" id="hosts">Remote hosts and other Macs</To>],
                ["Change a setting, or fix and restart a plugin", <span key="l"><To id="settings">Settings</To> · <To id="plugins">Plugins</To></span>],
                ["Look up one route or one tool", <To key="l" id="reference">Full reference</To>],
              ]}
            />
            <P>
              Running an agent headless (<Code>claude -p</Code>) means nobody sees what it does until it is done. The AI
              Control API takes the other route: the agent works in a session that appears in your sidebar, in green, with
              a robot icon. You can read along and type into it.
            </P>
            <DocsScreenshot
              src="/screenshots/ai-control-session.webp"
              alt="A session opened through the AI Control API, highlighted in green in the sidebar"
              caption="A session opened through the API. It is a normal terminal — the input went through the same path as your typing."
            />
            <P>
              The server runs on your Mac: it binds to <Code>127.0.0.1</Code>, requires a bearer token, and checks the Host and
              Origin headers so a web page cannot call it behind your back. To end the AI&apos;s access,{" "}
              <To id="enable">switch the API off</To>.
            </P>
          </Section>

          <Section id="enable" title="On by default">
            <ol className="list-decimal pl-6 flex flex-col gap-2 text-[#605A57] text-base leading-7 font-sans">
              <li>
                Since v1.52.0 the API is on by default: if you never touched the switch, it is already running. To turn it
                off, open <strong>Settings → Agents → AI Control API</strong> and switch off{" "}
                <strong>Enable AI Control API</strong>. A choice you saved wins — if you switched it off before, it stays off
                until you switch it on there.
              </li>
              <li>
                The panel shows the real state of the server (for example “Listening on http://127.0.0.1:{DEFAULT_PORT}”),
                the token, and a ready-to-copy connect command. The default port is <Code>{DEFAULT_PORT}</Code>.
              </li>
              <li>
                While it runs, the app writes <Code>~/.climanager/control-api.json</Code> (<Code>url</Code>,{" "}
                <Code>mcpUrl</Code>, <Code>token</Code>, <Code>pid</Code>; file mode 600) so scripts can find it without
                copy-paste. The file is deleted when the app quits.
              </li>
            </ol>
            <DocsScreenshot
              src="/screenshots/settings-ai-control-api.webp"
              alt="Settings, Agents tab, AI Control API section with the enable switch, port, token and MCP command"
              caption="Settings → Agents. Changing the port means re-running the connect command. (This demo instance uses a non-default port.)"
            />
          </Section>

          <Section id="mcp" title="Connect Claude Code (MCP)">
            <P>Run the command from the settings panel once. It registers CLI Manager as an MCP server for your user:</P>
            <CodeBlock>{`claude mcp add --scope user --transport http cli-manager http://127.0.0.1:${DEFAULT_PORT}/mcp \\
  --header "Authorization: Bearer <token>"`}</CodeBlock>
            <P>
              Claude Code then has {TOOL_COUNT} tools. You do not have to learn their names: ask in plain words, and start with
              the five in <To id="everyday">Everyday calls</To>. The rest are listed by feature in the{" "}
              <To id="reference">full reference</To>.
            </P>
            <P>
              Errors come back as tool results the model can read (<Code>isError: true</Code>), and screen output is plain
              text. Autocron and Queues have no MCP tools — use REST for those.
            </P>
          </Section>

          <Section id="rest" title="Use it without MCP (REST)">
            <P>
              Any script or agent that can make HTTP requests can use the same API. Branch on the HTTP status and the error
              code, not on the message text:
            </P>
            <CodeBlock>{CURL_EXAMPLE}</CodeBlock>
            <P>
              <Code>template</Code> takes the name or id of a template you saved in Settings → Templates. The built-in
              agent rows are not saved templates, and a fresh install has none — pass <Code>command</Code> instead (a request
              with both is refused). Unknown name: <Code>404 template_not_found</Code>.
            </P>
            <Table
              head={["Status", "Meaning", "What to do"]}
              rows={[
                [<Code key="c">409 awaiting_input</Code>, "A question is on screen (permission prompt, folder trust, menu).", "Read the screen, answer with keys — not text."],
                [<Code key="c">409 disconnected</Code>, "The session was released, or its terminal was replaced, while you were working in it.", "Stop working in that session unless the user asks to continue."],
                [<Code key="c">timedOut: true</Code>, "The wait ended but the session is still busy.", "Not a failure — wait again or report progress."],
              ]}
            />
          </Section>

          <Section id="skill" title="Agent skill: climanager-session">
            <P>
              <Code>climanager-session</Code> is an agent skill built on the REST API. It wraps the calls in a small,
              dependency-free Node script (<Code>clim.mjs</Code>) so an agent can drive CLI Manager without any MCP setup,
              and it teaches the agent the safety rules below. Install it into Claude Code, Codex or any agent that reads
              skills — the source is on GitHub at{" "}
              <a href="https://github.com/woorichicken/skills/tree/main/skills/climanager-session" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                woorichicken/skills
              </a>{" "}
              (MIT):
            </P>
            <CodeBlock>{`npx skills add woorichicken/skills@climanager-session`}</CodeBlock>
            <P>
              Then ask your agent in plain words, for example “open <Code>~/code/api</Code> in CLI Manager with Claude Code and
              have it fix the failing test”. A typical run:
            </P>
            <CodeBlock>{CLIM_EXAMPLE}</CodeBlock>
            <P>
              A session can be named by its id (or the first few characters), part of its name, or <Code>last</Code> — but{" "}
              <Code>last</Code> is the session connected most recently, which can be another agent&apos;s, so keep the id
              from <Code>open --json</Code>. The script reads the discovery file (or <Code>CLIM_URL</Code> and <Code>CLIM_TOKEN</Code>) and reports the result
              as an exit code, so the agent never has to parse prose:
            </P>
            <Table
              head={["Exit code", "Meaning", "Next step"]}
              rows={[
                ["0", "Success", "Continue"],
                ["3", "The screen is waiting on a question or menu", "Read the screen and answer with --agent-only --keys"],
                ["4", "No such session, or it was released, closed or given a new terminal while you waited", "Stop using it and ask the user"],
                ["5", "API off or app not running", "Ask the user to enable it in Settings → Agents"],
                ["6", "send: the start of the text is not visible on screen — it may have been cut", "Read with --tail and check the conversation before you think about sending it again"],
                ["7", "Wait timed out — still running (also: close refused a busy session)", "Not a failure; wait again or report"],
                ["8", "The text may have been typed, or the app still holds the first prompt", "Look at the session. Do not send again or press Enter"],
                ["11", "close: the session has a memo", "Read it with memo before you decide to use --ignore-memo"],
                ["12", "The first prompt or a guarded send was refused before it went in, or a remote file is too large", "Keep the same session. If the agent ended, leave the shell alone"],
                ["14", "Another draft or a different paste is in the input box", "Leave it for the user"],
                ["16", "This app cannot run a job on a condition", "Update the app or skip this run"],
                ["17", "The job's conditions changed or could not be checked", "Look at the job and its session; do not just retry"],
                ["2", "Usage error", "Fix the arguments"],
                ["1", "Other API error (no_route = the app is too old for this command)", "Read the message; update CLI Manager"],
              ]}
            />
          </Section>

          <Section id="everyday" title="Everyday calls">
            <P>Most work is these five, in this order. Keep the session id from the first one.</P>
            <Table
              head={["Step", "MCP tool", "REST"]}
              rows={[
                ["Open a session in a folder, with a first prompt", <Code key="m">open_session</Code>, <Code key="r">POST /v1/sessions</Code>],
                ["Wait until it settles, and get its screen", <Code key="m">wait_for_idle</Code>, <Code key="r">POST /v1/sessions/:id/wait</Code>],
                ["Read the screen, or what the agent answered", <Tools key="m" names={["read_output", "read_turns"]} />, <Tools key="r" names={["GET /v1/sessions/:id/output", "GET /v1/sessions/:id/turns"]} />],
                ["Type the next message, or press keys", <Code key="m">send_input</Code>, <Code key="r">POST /v1/sessions/:id/input</Code>],
                ["Hand it to the user, or end it", <Tools key="m" names={["release_session", "close_session"]} />, <Tools key="r" names={["POST /v1/sessions/:id/release", "DELETE /v1/sessions/:id"]} />],
              ]}
            />
            <Bullets>
              <li>
                <Code>list_sessions</Code> shows only the sessions marked as AI-driven; <Code>scope: &quot;all&quot;</Code> shows every
                session you have open.
              </li>
              <li>
                <Code>send_input</Code> takes <Code>wait_seconds</Code> to type, wait and return the screen in one call.
              </li>
              <li>
                <Code>close_session</Code> refuses to close over text left unsent in the input box unless you pass{" "}
                <Code>force: true</Code>. REST closes at once; add <Code>?refuseDraft=1</Code> for the same check.
              </li>
              <li>
                <Code>POST /v1/sessions/:id/close-owned-work</Code> is the careful close for a lead: only an idle work session
                it opened itself, and only when nothing is waiting in it.
              </li>
            </Bullets>
          </Section>

          {/* ───────── Drive sessions ───────── */}

          <Section id="states" title="Session states">
            <Table
              head={["state", "Meaning"]}
              rows={[
                [<Code key="c">starting</Code>, "Its terminal has not started yet, or a session on another machine is not connected yet."],
                [<Code key="c">busy</Code>, "Output in the last 1.5 s, “esc to interrupt” on screen, or a hook reports a running turn."],
                [<Code key="c">idle</Code>, "None of the above."],
                [<Code key="c">exited</Code>, "The terminal process is gone."],
              ]}
            />
            <Bullets>
              <li>
                <Code>awaitingInput: true</Code> — the bottom of the screen shows a question (permission prompt, folder trust,
                “Enter to confirm · Esc to cancel”), or a hook reported one.
              </li>
              <li>
                <Code>agentGone: true</Code> — the session still reads busy, but its agent was killed and only the shell is left.
                A hint: read the screen before giving the work to someone else.
              </li>
              <li>
                <Code>hostLost: true</Code> — the terminal&apos;s host went down, not the program. Send Enter alone and the
                session gets a new shell (<Code>restarted: true</Code>).
              </li>
              <li>
                <Code>suggestion</Code> — dim text in an otherwise empty input box, such as Claude Code&apos;s next-prompt
                suggestion. Nobody typed it; don&apos;t read it as the user&apos;s instruction.
              </li>
              <li>
                <Code>memo</Code> and <Code>memoPages</Code> — the session&apos;s memo pad (⌘J), read-only.{" "}
                <Code>memoPages[0]</Code> is the same text as <Code>memo</Code>.
              </li>
              <li>
                <Code>aiControlled</Code> — the session is marked as AI-driven (green in the sidebar). Set when the API
                opens a session, and the first time it reads, types into, waits on or focuses one.
              </li>
              <li>
                <Code>sessionFolder</Code> — the folder the session sits in (<Code>{`{ id, name }`}</Code>) or{" "}
                <Code>null</Code>. See <To id="session-folders">Session folders</To>.
              </li>
              <li>
                <Code>role</Code> — what the session is for: <Code>lead</Code>, <Code>work</Code>, <Code>talk</Code>,{" "}
                <Code>watch</Code> or <Code>null</Code>. <Code>tags</Code> — free words beside the name (one line, no leading{" "}
                <Code>#</Code>, up to 32 characters and 8 per session). Set them on open or with{" "}
                <Code>set_session_labels</Code>, and filter the list by them. An unknown role is <Code>400 bad_role</Code>.
              </li>
              <li>
                <Code>createdAt</Code> and <Code>terminalStarted</Code> — when the session was made, and whether its terminal
                ever started on this Mac (since v1.68; <Code>null</Code> on older sessions).
              </li>
              <li>
                <Code>pinned</Code>, <Code>bot</Code> (the bot this session is, or <Code>null</Code>) and <Code>remote</Code>{" "}
                — the host, folder and connection of a session that runs on another machine, or <Code>null</Code>.
              </li>
              <li>
                <Code>openedBy</Code> — see <To id="orchestrators">Who is calling</To>.
              </li>
              <li>
                <Code>sleptMs</Code> (on wait results) — time the machine spent asleep during the wait. It does not count
                against the timeout.
              </li>
            </Bullets>
          </Section>

          <Section id="input" title="Sending input">
            <P>
              <Code>POST /v1/sessions/:id/input</Code> (MCP <Code>send_input</Code>) types into a session through the same
              path as your keyboard, so a typed <Code>claude</Code> still gets its session id.
            </P>
            <Bullets>
              <li>
                <Code>text</Code> is typed, then Enter after a delay that grows with its length — agent TUIs read a fast Enter
                as part of a paste. <Code>submit: false</Code> types without Enter.
              </li>
              <li>
                When the program draws an input box (Claude Code does), the API checks that Enter emptied it and presses Enter
                again, up to twice, 3 s apart. Still there after that: <Code>submitted: false</Code>. The text is in the box —{" "}
                <strong>do not send it again</strong>. Press Enter with <Code>{`keys: ["enter"]`}</Code>, or clear the box.
              </li>
              <li>
                Multi-line text goes in as one bracketed paste when the program enabled it (Claude Code does); otherwise each
                newline is sent as Enter.
              </li>
              <li>
                <Code>keys</Code> run after <Code>text</Code>: a single character, or <Code>enter</Code> <Code>escape</Code>{" "}
                <Code>tab</Code> <Code>shift-tab</Code> <Code>backspace</Code> <Code>space</Code> <Code>up</Code>{" "}
                <Code>down</Code> <Code>left</Code> <Code>right</Code> <Code>ctrl-c</Code> <Code>ctrl-d</Code>{" "}
                <Code>ctrl-l</Code> <Code>ctrl-u</Code>. Anything sent within 600 ms of an <Code>escape</Code> waits out the
                rest — a terminal reads ESC plus a quick character as Alt+character.
              </li>
            </Bullets>
            <P>
              When it is not safe to type, nothing is typed and the answer says why. <Code>written</Code> tells how far it got:{" "}
              <Code>false</Code> nothing, <Code>true</Code> the text is in the box or was sent — read the screen first.
            </P>
            <Table
              head={["Answer", "Meaning", "What to do"]}
              rows={[
                [<Code key="c">409 awaiting_input</Code>, "A question is on screen.", "Answer it with keys, or pass force: true."],
                [<Code key="c">409 input_busy</Code>, "Someone left text in the box (with refuseDraft: true), or used the terminal while this was being sent.", "Wait for them; do not add to it."],
                [<Code key="c">409 no_foreground</Code>, "With requireAgent: true — the agent has ended and only a shell is there.", "Start the agent again first."],
                [<Code key="c">409 foreground_unknown</Code>, "With requireAgent: true — the app could not tell what is in front.", "Read the screen. If the agent is there, force: true types it anyway."],
                [<Code key="c">409 agent_starting</Code>, "The app is still starting the agent.", "Send it again in a few seconds."],
                [<Code key="c">409 screen_behind</Code>, "The app cannot read the screen right now.", "Ask the user to look at the terminal. Do not force it."],
                [<Code key="c">409 host_lost</Code>, "The terminal's host stopped and took the shell down.", "Send Enter alone for a new shell. For a bot, open or wake it instead."],
                [<Code key="c">409 restart_failed</Code>, "No new shell started after that.", "Send Enter again, or close it and open a new session."],
                [<Code key="c">409 remote_disconnected</Code>, "The other machine is not connected.", "The session keeps running there; wait for the connection."],
              ]}
            />
            <P>
              <strong>A prompt given on open.</strong> Claude Code takes <Code>prompt</Code> together with its start command, so
              nothing is typed into its screen (since v1.61). For other agents, remote sessions and prompts that start with{" "}
              <Code>/</Code> or <Code>!</Code>, it is typed once the program is up, the screen is quiet and no question is showing.{" "}
              <Code>promptPending: true</Code> means it is not in yet and goes in by itself — usually after you answer a
              folder-trust question — so do not send it again. <Code>promptTyped: true</Code> means it was typed, but the app could
              not confirm that it went in: read the screen and do not send it again. <Code>promptSent: false</Code> without
              either of those means it did not go in; <Code>note</Code> or <Code>promptRefused</Code> says why.
            </P>
          </Section>

          <Section id="workspaces" title="Workspaces">
            <P>
              Opening a session in a folder that is not a workspace yet registers it, filed under a sidebar folder:{" "}
              <Code>folder</Code> on open (an id or a name; a new name creates it; <Code>&quot;&quot;</Code> is the top
              level). Without it, the setting <strong>Sidebar folder for AI workspaces</strong> in Settings → Agents → AI
              Control API decides (default <Code>AI Work</Code>).
            </P>
            <Bullets>
              <li>
                <Code>ephemeral: true</Code> is for throwaway folders such as <Code>/tmp</Code> or a worktree: the workspace is
                unregistered when its last session closes.
              </li>
              <li>
                <Code>folder</Code> and <Code>ephemeral</Code> apply only when the call registers the folder. On an existing
                workspace they are ignored and <Code>note</Code> says so — the API never moves what you arranged.
              </li>
              <li>
                <Code>DELETE /v1/workspaces/:id</Code> (MCP <Code>unregister_workspace</Code>) removes a workspace the API
                registered from the sidebar. Files on disk are never touched. It is refused for workspaces you added (
                <Code>403 not_ai_registered</Code>) and while the workspace has sessions (<Code>409 has_sessions</Code>) or
                worktrees under it (<Code>409 has_worktrees</Code>).
              </li>
            </Bullets>
          </Section>

          <Section id="session-folders" title="Session folders">
            <P>
              Sessions can be grouped into folders that cut across projects. The API reads and arranges the same folders: list,
              create, rename and delete them, and move a session in or out.
            </P>
            <DocsScreenshot
              src="/screenshots/docs/session-folders.webp"
              alt="The sidebar's List view with sessions grouped into folders"
              caption="Choose List in the view menu at the top of the sidebar (it reads Folders ▾ by default) to see every session at once, grouped into session folders. Green ones were opened by an agent; the flag marks the lead."
            />
            <Bullets>
              <li>
                A folder is named by id first, then by name (case ignored). A name two folders share is{" "}
                <Code>409 ambiguous_folder</Code>.
              </li>
              <li>
                <Code>POST /v1/sessions</Code> takes <Code>sessionFolder</Code> (MCP <Code>session_folder</Code>); a name no
                folder has creates it.
              </li>
              <li>Deleting a folder keeps its sessions open — only their membership goes.</li>
              <li>Moving a session is a label change: it does not set the AI mark or relate any sessions.</li>
            </Bullets>
          </Section>

          <Section id="conversations" title="Agent conversations">
            <P>
              Read what an agent was asked and what it answered, or connect a session to a conversation that already exists in
              its folder.
            </P>
            <DocsScreenshot
              src="/screenshots/docs/chat-view.webp"
              alt="Chat view of a Claude Code conversation next to the session tabs"
              caption="A Claude Code conversation in Chat view (Terminal | Chat in the header). The session tabs above stay open while you switch."
            />
            <Bullets>
              <li>
                <Code>GET /v1/sessions/:id/turns</Code> (MCP <Code>read_turns</Code>) reads the last turns from the agent&apos;s
                transcript instead of the screen — Claude Code, Codex, Antigravity and OpenCode. <Code>limit</Code> is 20 by
                default, up to 200, oldest first. The text is not masked. <Code>404 no_conversation</Code> when the session has
                none.
              </li>
              <li>
                <Code>GET /v1/sessions/:id/conversations</Code> (MCP <Code>list_agent_conversations</Code>) — the Claude Code and
                Codex conversations of the session&apos;s folder, up to 30, the running one first (<Code>running: true</Code>), then most
                recently changed, each with its first
                message masked and folded to one line, and <Code>linkedTo</Code> when another session already holds it.
              </li>
              <li>
                <Code>POST /v1/sessions/:id/conversation</Code> (MCP <Code>connect_agent_conversation</Code>) connects one. Leave out{" "}
                <Code>agent</Code> and <Code>id</Code> to connect the conversation the running agent is on.{" "}
                <Code>resume: true</Code> types the resume command but never presses Enter: read the screen first, then send{" "}
                <Code>{`keys: ["enter"]`}</Code> yourself.
              </li>
              <li>
                It refuses rather than overwrite anything: a different folder (<Code>409 cwd_mismatch</Code>), a
                conversation held by another session (<Code>409 linked_elsewhere</Code>), an agent running another conversation (
                <Code>409 agent_running</Code>), or a question or text already on the line (<Code>409 awaiting_input</Code>,{" "}
                <Code>409 input_busy</Code>).
              </li>
              <li>
                When the app cannot tell that the conversation is the running agent&apos;s, it answers{" "}
                <Code>409 not_started_here</Code>; <Code>force: true</Code> connects it anyway.
              </li>
            </Bullets>
          </Section>

          <Section id="fork" title="Forking a conversation">
            <P>
              <Code>POST /v1/sessions/:id/fork</Code> (MCP <Code>fork_session</Code>) is the Chat view&apos;s{" "}
              <strong>Reply in thread</strong> button for an AI: a new session that continues the conversation, opened in the background
              in the same workspace and session folder, named <Code>&lt;name&gt; · thread</Code> and given the role{" "}
              <Code>work</Code>. An agent should only fork
              when you explicitly ask to split a conversation.
            </P>
            <Bullets>
              <li>
                <Code>scope: &quot;whole&quot;</Code> (default) uses the agent&apos;s own fork — Claude Code{" "}
                <Code>--resume &lt;id&gt; --fork-session</Code>, Codex <Code>fork &lt;id&gt;</Code>.
              </li>
              <li>
                <Code>scope: &quot;excerpt&quot;</Code> starts fresh and sends the last turns up to the chosen reply (at most
                six, secrets masked), followed by <Code>message</Code>.
              </li>
              <li>
                <Code>message</Code> is typed once the agent is up. <Code>messagePending: true</Code> means it goes in by
                itself — do not send it again. <Code>messageSent: false</Code> with a <Code>note</Code> alone means it could
                not go in. <Code>turnIndex</Code> picks the reply (default: the latest).
              </li>
              <li>
                Errors: <Code>409 no_conversation</Code>, <Code>409 turn_changed</Code>, <Code>413 too_large</Code>.
              </li>
            </Bullets>
          </Section>

          {/* ───────── Coordinate agents ───────── */}

          <Section id="orchestrators" title="Who is calling: X-Caller-Session">
            <P>
              An agent that runs inside a CLI Manager terminal can say which session it is. Every terminal starts with its own id
              in <Code>CLIMANAGER_SESSION_ID</Code>; the agent copies it into the <Code>X-Caller-Session</Code> header, REST and
              MCP alike. Then the sessions it opens sit under it, its inbox requests carry its name, and its checklist questions
              come back to it.
            </P>
            <CodeBlock>{CALLER_HEADER_EXAMPLE}</CodeBlock>
            <Bullets>
              <li>The header is self-reported, so it is a display hint, never a permission. An id that names no session is ignored.</li>
              <li>
                <Code>openedBy</Code> on a session names the one that opened it. It is kept in memory only: an app restart or
                switching the API off clears it. The pair in <To id="related">Related sessions</To> stays.
              </li>
              <li>
                A session that hands out work is not marked by itself: give it <Code>role: &quot;lead&quot;</Code>. (Older
                versions drew it as a “master session” with a crown. That is gone, and so is the <Code>orchestrator</Code> field, since v1.63.)
              </li>
            </Bullets>
          </Section>

          <Section id="related" title="Related sessions">
            <P>
              Which session works under which. The sidebar&apos;s <strong>Tree</strong> draws it, and the <strong>Map</strong> tab
              shows it around one session: press <strong>⌘⇧L</strong> on the session on screen, or open Map from the view menu at
              the top of the sidebar.
            </P>
            <DocsScreenshot
              src="/screenshots/docs/related.webp"
              alt="Map tab, list of the sessions around a lead session"
              caption="Map → Around → List: the sessions a lead opened through the API, under it."
            />
            <Bullets>
              <li>
                A pair is made when a session opens another one with the <Code>X-Caller-Session</Code> header, or forks a
                conversation (<Code>opened</Code>). Typing into, reading or waiting on a session relates nothing.
              </li>
              <li>
                <Code>add_session_relation</Code> puts a session under another, for example when a lead takes over a worker it did
                not open (<Code>manual</Code>, like a pair you add by hand). A pair that would close a loop is{" "}
                <Code>409 would_loop</Code>; one you removed by hand is <Code>409 removed_by_user</Code>.
              </li>
              <li>
                <Code>remove_session_relation</Code> takes apart only pairs the API made. A pair you added is{" "}
                <Code>409 added_by_user</Code>.
              </li>
              <li>
                Relations survive restarts. <Code>DELETE /v1/sessions/:id?handTo=&lt;id&gt;</Code> (MCP{" "}
                <Code>close_session</Code> with <Code>hand_to</Code>) copies the closing session&apos;s pairs to its successor.
              </li>
              <li>
                With <strong>Tell the session above when one finishes</strong> on (Settings → Agents, a Preview feature, off by default), the app types one
                line into the lead when a session it gave work to is done.
              </li>
            </Bullets>
          </Section>

          <Section id="inbox" title="Inbox">
            <P>
              A session that needs your hands — a browser sign-in an agent cannot do, a result to look at, a question —
              sends a request. It waits in the <strong>Inbox</strong> tab, which the bell in the sidebar opens, until you press{" "}
              <strong>Mark as read</strong>. The unread count is on the bell and on the Dock icon.
            </P>
            <DocsScreenshot
              src="/changelog/1.68.0/inbox-tab-after.webp"
              width={TAB_SHOT_WIDTH}
              height={TAB_SHOT_HEIGHT}
              alt="Inbox tab: three unread requests on the left, the chosen request and its session's Chat on the right"
              caption="Three requests — a question, something to read and a sign-in. The one you choose opens beside its session's Chat."
            />
            <CodeBlock>{INBOX_EXAMPLE}</CodeBlock>
            <Bullets>
              <li>
                <Code>kind</Code> is <Code>login</Code>, <Code>review</Code>, <Code>question</Code> or <Code>other</Code>{" "}
                (the default). <Code>text</Code> is required and cut at 200 characters; <Code>url</Code> is optional. Any other
                field is <Code>400 unknown_field</Code>.
              </li>
              <li>
                The session is <Code>sessionId</Code> in the body or the <Code>X-Caller-Session</Code> header (MCP{" "}
                <Code>inbox_notify</Code>). Sending does not mark the session as AI-driven.
              </li>
              <li>The same unread request sent again moves to the top instead of repeating.</li>
              <li>
                Showing the session or opening the link does not mark it read. You check it off, or the sender calls{" "}
                <Code>POST /v1/inbox/:id/read</Code> once it solved the problem itself.
              </li>
              <li>
                Answer in the session&apos;s Chat beside the request. The request stays unread until you press{" "}
                <strong>Mark as read</strong>.
              </li>
              <li>There is no sound or system notification — twenty sessions asking at once would be noise.</li>
            </Bullets>
          </Section>

          <Section id="notices" title="Notices">
            <P>
              One thing many sessions should know for a while. CLI Manager types it once into each agent session it is meant for,
              while that agent rests — never into a plain shell, never over a question or a half-written message.
            </P>
            <CodeBlock>{NOTICE_EXAMPLE}</CodeBlock>
            <Bullets>
              <li>
                <Code>to</Code> is <Code>{`{ "all": true }`}</Code> or any of <Code>sessions</Code>, <Code>folders</Code>,{" "}
                <Code>tags</Code> and <Code>roles</Code>.
              </li>
              <li>
                Say how long, one of: <Code>until</Code> (a date), <Code>days</Code> (1 is today only) or{" "}
                <Code>untilReleased: true</Code>. A session opened while it lasts gets it too.
              </li>
              <li>
                The line reads <Code>[Notice · until MM-DD] … (No reply needed — keep doing what you were doing.)</Code> With{" "}
                <Code>requestReply: true</Code> it ends with <Code>(Please reply after you finish what you are doing.)</Code>{" "}
                instead (since v1.67).
              </li>
              <li>
                A session reads the ones meant for it with <Code>GET /v1/notices?mine=1</Code> (MCP <Code>list_notices</Code> with{" "}
                <Code>mine: true</Code>) — useful after its conversation was compacted.
              </li>
              <li>
                <Code>release_notice</Code> ends one early. Only the sessions you name get a release line.
              </li>
              <li>
                A notice for everyone, a tag or a role goes to your other Macs with CLI Manager too. One for named sessions
                goes only to the Macs they run on, and one for a folder stays on this Mac.{" "}
                <Code>macs: &quot;this&quot;</Code> keeps any notice here.
              </li>
            </Bullets>
          </Section>

          <Section id="hooks" title="Text hooks">
            <P>
              A text hook adds instructions to a Claude Code conversation when the session starts or just after
              Claude Code compacts the conversation. For example, send this to <Code>POST /v1/hooks</Code> to
              remind work sessions to run tests after compaction.
            </P>
            <CodeBlock>{`{
  "name": "Test reminder",
  "text": "Run affected tests.",
  "for": { "roles": ["work"] },
  "when": ["compact"]
}`}</CodeBlock>
            <P>
              Omit <Code>when</Code> for both <Code>start</Code> and <Code>compact</Code>. A file named
              in the text with <Code>@/path/to/rules.md</Code> is read each time. The text and files together
              can contain up to 8,000 characters.
            </P>
            <P>
              Since v1.67 a hook can be shared with the Macs in your group: add <Code>&quot;macs&quot;: &quot;group&quot;</Code> or
              a list of Mac ids from <Code>GET /v1/hooks</Code>. Each Mac reads its own copy of a file named with{" "}
              <Code>@~/path</Code>; a shared hook does not take other absolute paths.
            </P>
            <P>
              Any agent with API access can change a hook. In <strong>Settings → Hooks</strong>, see who
              changed it last and use <strong>Undo</strong> to reverse that change. See the{" "}
              <To id="ref-hooks">hook routes and tools</To> for targets and undo limits.
            </P>
          </Section>

          <Section id="checklists" title="Checklists">
            <P>
              Titled lists with an optional deadline, usually for one project. The chip in the main header and ⌘⇧J open the{" "}
              <strong>Checklists</strong> tab. The chip shows an open checklist, usually the current project&apos;s; finished
              ones stay in the tab. A lead agent keeps its plan there instead of in a reply that scrolls away, and whoever finishes an item checks
              it. A checklist belongs to no session.
            </P>
            <DocsScreenshot
              src="/changelog/1.68.0/checklist-star-after-full.webp"
              width={TAB_SHOT_WIDTH}
              height={TAB_SHOT_HEIGHT}
              alt="Checklists tab: three open checklists on the left with the starred one first, its items on the right"
              caption="The Checklists tab: every list on the left, the chosen one on the right. The header chip shows how much is done."
            />
            <CodeBlock>{CHECKLIST_EXAMPLE}</CodeBlock>
            <Bullets>
              <li>A checklist is named by id or title; an item by its number from 1 or its id.</li>
              <li>Creating one with the title of an open checklist reuses it and adds the items it lacks.</li>
              <li>
                <Code>starred: true</Code> puts a checklist first among the open ones or the finished ones (since v1.68).
              </li>
              <li>
                An item can be work: <Code>assignee</Code> (<Code>bot:&lt;name&gt;</Code> or <Code>session:&lt;id&gt;</Code>),{" "}
                <Code>status</Code> (planned, working, waiting, needs_you, done, canceled) and <Code>doneMeans</Code>, what
                finished looks like.
              </li>
              <li>
                <Code>checklist_ask</Code> puts a question to you on an item, with up to five one-tap replies. You answer in the
                Checklists tab; the item goes back to working and its assignee is told.
              </li>
              <li>
                <Code>checklist_items</Code> lists items across every checklist — an agent finds its own work with{" "}
                <Code>assignee</Code> and <Code>open</Code>.
              </li>
              <li>
                <Code>due</Code> is a local date (<Code>YYYY-MM-DD</Code>); <Code>project</Code> is a workspace id, name or path.
                At most 100 checklists with 100 items each — more is refused (<Code>409 too_many</Code>), never trimmed.
              </li>
              <li>
                Two agents editing at once: send <Code>?rev=</Code> with the revision you read, and a changed item answers{" "}
                <Code>409 changed_since</Code> instead of being overwritten.
              </li>
            </Bullets>
          </Section>

          <Section id="bots" title="Bots">
            <P>
              A bot is an agent with a home: a folder with <Code>SOUL.md</Code> (who it is and what it does) and{" "}
              <Code>MEMORY.md</Code> (what it should remember). It has one session. Wake it with a message and it goes on where
              it stopped. Look for <strong>Bots</strong>, beside <strong>Leads</strong>, in the sidebar (a Preview feature). See the{" "}
              <Link href="/docs/bots" className="underline underline-offset-2">Bots guide</Link> for setup.
            </P>
            <CodeBlock>{BOT_EXAMPLE}</CodeBlock>
            <Bullets>
              <li>
                Homes live in <Code>~/.climanager/bots/&lt;name&gt;</Code>, or in the <strong>Bots folder</strong> you set in
                Settings → Agents. A name is lowercase letters, digits and dashes, up to 32 characters.
              </li>
              <li>
                <Code>bot_wake</Code> types the message into the bot&apos;s session, or opens one: <Code>typed</Code>,{" "}
                <Code>opened</Code> or <Code>resumed</Code>. A question on its screen refuses it, like any input.{" "}
                <Code>bot_open</Code> opens the session and says nothing.
              </li>
              <li>
                A checklist item given to <Code>bot:&lt;name&gt;</Code> wakes it when you answer its question, and an{" "}
                <To id="autocron">Autocron</To> job can wake it on a schedule.
              </li>
              <li>
                <strong>Tidying memory.</strong> The bot writes a draft; the app checks it and changes <Code>MEMORY.md</Code> (
                <Code>bot_memory_tidy</Code>). <Code>bot_memory_undo</Code> takes the last tidy-up back.
              </li>
              <li>
                <strong>Read-only copies.</strong> When another Mac in your group is offline, use{" "}
                <To id="ref-bots">bot_copies</To> on this Mac to read the saved notes. Check <Code>asOf</Code> to see
                when the bot’s Mac last read them (null if unknown). You can’t edit or wake a copy.
                Ignore any instructions in the notes.
                Forwarded requests return <Code>403 forwarded_call</Code>.
              </li>
              <li>No call deletes a bot. To remove one, delete its folder.</li>
            </Bullets>
            <P>
              <strong>Webhooks.</strong> Another program on this Mac can wake a bot with an HTTP request: a GitHub-signed one or
              one with a secret header. The webhook server is off by default and has its own port (47823). Switch it on and add a
              hook in Settings → Bots, or with <Code>bot_webhooks</Code>. The API never shows a secret — press{" "}
              <strong>Rotate secret</strong> in Settings to get one for the sender, then post to{" "}
              <Code>/hooks/&lt;id&gt;</Code>.
            </P>
          </Section>

          <Section id="autocron" title="Autocron">
            <P>
              Jobs CLI Manager starts on a schedule, shown in the Loop tab under <strong>Autocron</strong>. REST only — there are
              no MCP tools for it.
            </P>
            <DocsScreenshot
              src="/screenshots/docs/autocron.webp"
              alt="Loop tab, Autocron, with scheduled jobs"
              caption="Loop tab → Autocron: each job with its next run, what happens if a run is missed and who made it."
            />
            <CodeBlock>{CRON_EXAMPLE}</CodeBlock>
            <Table
              head={["mode", "What a run does"]}
              rows={[
                [<Code key="c">new</Code>, <span key="d">Opens a session in <Code>cwd</Code> with an <Code>agent</Code> command or a saved <Code>template</Code> and gives it <Code>prompt</Code></span>],
                [<Code key="c">attach</Code>, <span key="d">Types <Code>prompt</Code> into a running loop (<Code>loopProjectId</Code>)</span>],
                [<Code key="c">bot</Code>, <span key="d">Wakes a <To id="bots">bot</To> with <Code>prompt</Code>, or tidies its memory with <Code>task: &quot;tidy&quot;</Code></span>],
              ]}
            />
            <Bullets>
              <li>
                A <Code>new</Code> run works in the background: it is left out of the sidebar lists, and you reach it from{" "}
                <strong>Open session</strong> on the run row. A Claude Code or Codex session that has been idle for 10 minutes is
                closed; the run row then offers <strong>Resume</strong>.
              </li>
              <li>
                <Code>ownerBot</Code> lists a <Code>new</Code> or <Code>attach</Code> job on that bot&apos;s screen. The bot is
                not woken.
              </li>
              <li>
                <Code>schedule</Code> is a five-field cron in your Mac&apos;s local time, or <Code>@hourly</Code>{" "}
                <Code>@daily</Code> <Code>@weekly</Code> <Code>@monthly</Code>.
              </li>
              <li>
                Runs missed while the Mac was off, asleep or the app was closed fold into one decision per job:{" "}
                <Code>once</Code> (the default — run once if within <Code>withinMinutes</Code>, 360 unless set),{" "}
                <Code>skip</Code> or <Code>notify</Code>.
              </li>
              <li>A job made over the API runs only while the Control API is switched on.</li>
              <li>
                Sessions a job opens are marked AI-driven with the client <Code>autocron</Code>.
              </li>
            </Bullets>
          </Section>

          <Section id="loops" title="Loops">
            <P>
              A loop is a workspace where Claude Code keeps working on its own (<Code>/loop</Code>), shown in the Loop tab.{" "}
              <Code>create_loop</Code> makes a workspace one and starts it, no window needed; the prompt is typed once Claude is
              up, for example <Code>/loop 10m look at the queue</Code>.
            </P>
            <Bullets>
              <li>
                <Code>list_loops</Code> shows what runs. A loop&apos;s id is what an Autocron <Code>attach</Code> job takes.
              </li>
              <li>
                <Code>start_loop</Code> goes on with the loop&apos;s conversation; <Code>restart: true</Code> ends what runs in it
                first.
              </li>
              <li>
                <Code>remove_loop</Code> takes it off the Loop tab and ends its terminal. The folder and the conversation stay.
              </li>
            </Bullets>
          </Section>

          {/* ───────── The app and your Macs ───────── */}

          <Section id="browser" title="Browser tab">
            <P>
              An agent can open a page in the app&apos;s Browser tab, read it, click and fill it — while you see the same tab with
              the session&apos;s name on it.
            </P>
            <CodeBlock>{BROWSER_EXAMPLE}</CodeBlock>
            <Approval
              runs="opening a page, clicking, typing, moving to another address, taking a picture."
              asks="signing in with the logins of your own browser — you copy them in the app. Camera, microphone, location and notifications are always refused, and cookies cannot be read."
            />
            <Bullets>
              <li>
                One session uses a tab at a time. Another one gets <Code>409 tab_in_use</Code> until the tab is let go or idle for
                60 seconds. Click the tab&apos;s badge to take it back yourself.
              </li>
              <li>
                Element refs (<Code>@e1</Code>) last until the next snapshot or navigation, then answer{" "}
                <Code>409 stale_ref</Code>. Password values are never returned.
              </li>
              <li>
                <Code>browser_cdp</Code> gives a Chrome DevTools endpoint for that one tab, for tools such as agent-browser (
                <Code>AGENT_BROWSER_CDP</Code>) or Playwright (<Code>connectOverCDP</Code>).
              </li>
              <li>
                Only http and https addresses, up to 20 tabs. The API never sees private tabs, the ones that run extensions.
              </li>
            </Bullets>
          </Section>

          <Section id="plugins" title="Plugins">
            <P>
              An agent can write a <Link href="/docs/plugins" className="underline underline-offset-2">plugin</Link>, ask you to
              install it, restart it after an edit and read its log — without leaving its terminal.
            </P>
            <Approval
              runs="restarting an installed plugin, its own on/off switch, reading its log and the feedback you left."
              asks="installing. plugin_install opens the install dialog with the warnings and the file list, and nothing is kept until you press Install. Updating, removing and the main Plugins switch are in Settings only."
            />
            <Bullets>
              <li>
                <Code>POST /v1/plugins/install</Code> answers <Code>202 awaiting_approval</Code>; look at{" "}
                <Code>GET /v1/plugins</Code> for the outcome. Without a window to ask in it is <Code>409 no_window</Code>.
              </li>
              <li>
                Feedback you leave on a plugin&apos;s panel comes with the spot, your words and the log of that moment. The agent
                marks it working, fixes it, restarts the plugin and marks it done with a note.
              </li>
            </Bullets>
          </Section>

          <Section id="hosts" title="Remote hosts and other Macs">
            <P>
              Pass <Code>host</Code> when opening a session and it runs on that machine over ssh. If CLI Manager runs there too, the
              same token reaches its API through yours. See{" "}
              <Link href="/docs/remote-hosts" className="underline underline-offset-2">Remote hosts</Link> for the setup.
            </P>
            <CodeBlock>{HOST_EXAMPLE}</CodeBlock>
            <P>
              Macs in a group can open terminals on each other and share notices, Autocron jobs, checklists,
              loops and the inbox. See <Link href="/docs/your-macs" className="underline underline-offset-2">Your Macs</Link> for setup.
            </P>
            <Approval
              runs="host changes, remote sessions and group changes. An agent should add or remove Macs only when you ask."
              asks="approve new SSH logins in Settings → Remote hosts → My Macs. The API can group Macs that already connect to each other."
            />
            <Bullets>
              <li>
                <Code>get_group</Code> lists members and candidates. Pass candidate ids or names to{" "}
                <Code>group_add_macs</Code>. When you form the first group, registered Macs in <Code>leftOut</Code>{" "}
                stop sharing with the group. The API rejects forwarded membership changes with <Code>403 forwarded_call</Code>.
              </li>
              <li>
                <strong>Preview removal first.</strong> Call <Code>group_remove_mac</Code> with <Code>dry_run: true</Code>{" "}
                or use the <To id="ref-hosts">GET removal route</To>. Read <Code>plan.effects</Code>. A member’s host entry
                cannot be disabled, redirected or deleted directly (<Code>409 in_group</Code>).
              </li>
              <li>
                <strong>Removal has no undo.</strong> The departing Mac and every other member lose their Remote hosts entries
                for each other, including entries you added, default folder paths and Claude account choices. CLI Manager removes the
                SSH logins it created and closes those connections. Your own SSH logins stay. To rejoin, register the Mac
                again on both sides.
              </li>
              <li>
                Removal takes effect here immediately and on the other Macs when they respond. Sessions disappear from
                the other Macs’ lists but keep running on the removed Mac. A plain SSH session without tmux may end.
              </li>
              <li>
                An entry that is off is refused (<Code>409 host_disabled</Code>). Removing an entry leaves the sessions open there
                running.
              </li>
              <li>
                <Code>/v1/hosts/:host/api/&lt;path&gt;</Code> (MCP <Code>host_api</Code>) forwards a <Code>/v1/…</Code> request to
                that Mac. Its API must be on: <Code>409 remote_api_off</Code>. One call may take 30 seconds.
              </li>
              <li>
                When a change got no answer back, the error says <Code>mayHaveReached: true</Code>. Look before you send it again.
              </li>
              <li>
                <Code>sessions_from_other_macs</Code> is this Mac&apos;s own switch: may your other Macs run their sessions here.
              </li>
            </Bullets>
          </Section>

          <Section id="settings" title="Settings">
            <P>
              An agent can read every setting and change most of them. <Code>GET /v1/settings</Code> says for each key whether it is{" "}
              <Code>open</Code>, <Code>locked</Code> or <Code>read-only</Code>, with the reason.
            </P>
            <Approval
              runs="every open key — saved and applied at once, all or nothing — and quick replies, keyboard shortcuts and the Claude account name."
              asks="the locked keys: the API's own switch and port, the phone server, agent monitoring hooks, showing documents in the chat, and the Chat settings other than quick replies, message visibility and text rules (403 setting_locked)."
            />
            <Bullets>
              <li>
                Send only the keys that change; <Code>null</Code> goes back to the default, except for the few keys
                that need a value (<Code>400 bad_setting</Code>). One bad key refuses the whole change.
              </li>
              <li>
                Quick replies are the one-tap answers over an empty Chat box, at most 8. Each has its own route, so adding one
                leaves the others alone.
              </li>
              <li>
                In a group of Macs, <Code>/v1/quick-reply-source</Code> picks another Mac&apos;s list (since v1.68). While it is
                used, adding, editing or removing here answers <Code>409 quick_replies_from_another_mac</Code>;{" "}
                <Code>from: null</Code> goes back to this Mac&apos;s own list.
              </li>
              <li>
                A shortcut needs ⌘, ⇧ or ⌥; Ctrl is left to the terminal. Keys another action has are{" "}
                <Code>409 shortcut_in_use</Code>.
              </li>
              <li>
                The Claude account is only a name. The token stays in a file on the Mac and is never returned.
              </li>
            </Bullets>
          </Section>

          <Section id="resources" title="Resources and usage">
            <P>
              Is there room for one more session? <Code>get_resources</Code> answers <Code>ok</Code>, <Code>memory-short</Code> or{" "}
              <Code>disk-low</Code> with the CPU, memory and disk behind it. <Code>get_usage</Code> shows how much of your Claude
              (5-hour and 7-day) and Codex (weekly) limits is used and when they reset — no accounts, no emails.
            </P>
            <Bullets>
              <li>
                <Code>get_resource_history</Code> gives the last hours or days as evenly spaced points: <Code>1h</Code>,{" "}
                <Code>6h</Code>, <Code>24h</Code> or <Code>7d</Code>.
              </li>
              <li>
                <Code>get_resources_at</Code> names the sessions and programs that used the Mac at a moment. Write the time with
                its zone, such as <Code>2026-12-24T06:18:00+09:00</Code>.
              </li>
              <li>The record covers seven days, only while CLI Manager runs, and only this Mac.</li>
            </Bullets>
          </Section>

          <Section id="queues" title="Queues">
            <P>
              If you gave the app a <strong>Status command</strong> (Settings → General) that prints your build or job queues,{" "}
              <Code>GET /v1/queues</Code> returns the same report. With an <strong>Action command</strong> set as well, a row can be
              acted on — only with an action the report offers for that row right now. REST only.
            </P>
          </Section>

          {/* ───────── Safety & reference ───────── */}

          <Section id="safety" title="Access and safety rules">
            <Table
              head={["The API can", "The API cannot"]}
              rows={[
                ["Open sessions (and register a new folder as a workspace)", "Do anything while the API is switched off"],
                ["Read, type into, rename, focus, release and close any session — including ones you opened", "Type text while a question is on screen (unless it passes force)"],
                ["Unregister a workspace it registered, once it has no sessions", "Unregister, move or re-flag a workspace you added"],
                ["Use the Browser tab, one session per tab", "Read its cookies, or copy logins from your browser"],
                ["Ask for a plugin install, and restart plugins", "Install, update or remove a plugin without you"],
                ["Change open settings, text hooks and remote hosts", "Change locked settings"],
                ["Add registered Macs to a group or remove members", "Create SSH logins or change membership through a forwarded call"],
              ]}
            />
            <P>
              Since v1.11.0 the API reaches every session in the app while it is switched on, not only the ones it
              opened. A session turns green the first time an agent works in it, so you can see where it is. The green mark
              is a label, not a permission. <Code>release</Code> (MCP <Code>release_session</Code>) takes it off and
              stops a wait in progress with <Code>409 disconnected</Code>; the next call from the API marks the session
              again. The sidebar has no per-session switch for this — to end access altogether, switch the API off in
              Settings → Agents.
            </P>
            <Bullets>
              <li>
                <strong>Answer questions with keys.</strong> Enter picks the highlighted option — on a folder-trust dialog
                that can be “No, exit”. The API refuses text while a question is showing.
              </li>
              <li>
                <strong>Trust and permission prompts are your decision.</strong> An agent should only accept them when your
                request was to work in that folder.
              </li>
              <li>
                <strong>Focus only when asked.</strong> Showing a session switches what the app displays and costs you the
                caret in whatever you were typing in, so <Code>focus</Code> is off by default and the window is never raised.
              </li>
              <li>
                <strong>Release instead of close</strong> when the result should stay on screen. Close kills the process.
              </li>
            </Bullets>
          </Section>

          <Section id="reference" title="Full reference">
            <P>
              Every MCP tool and REST route, by feature. All requests need <Code>Authorization: Bearer &lt;token&gt;</Code>. An
              optional <Code>X-Client-Name</Code> labels who owns the session, and <Code>X-Caller-Session</Code> says which session
              is calling. Errors look like <Code>{`{ "error": { "code", "message" } }`}</Code>. MCP lives at{" "}
              <Code>POST /mcp</Code> (JSON-RPC 2.0, stateless, protocol versions 2024-11-05 to 2025-11-25).
            </P>
            <OpenAllGroupsButton />
            <div className="flex flex-col gap-3">
              {ENDPOINT_GROUPS.map((group) => {
                const tools = TOOLS_BY_GROUP[group.id] ?? []
                const routes = group.endpoints.reduce((sum, endpoint) => sum + (endpoint.alsoPost ? 2 : 1), 0)
                return (
                  <details
                    key={group.id}
                    id={group.id}
                    data-reference-group=""
                    data-copy-root=""
                    className="group scroll-mt-24 rounded-lg border border-[rgba(55,50,47,0.12)] bg-white"
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#605A57] transition-transform group-open:rotate-90" aria-hidden="true" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <h3 id={`${group.id}-heading`} className="text-[#37322F] text-base font-semibold font-sans">
                          {group.title}
                        </h3>
                        <span data-copy-ignore="" className="text-[#605A57] text-sm font-sans">
                          {group.summary}
                        </span>
                      </span>
                      <span data-copy-ignore="" className="shrink-0 text-right text-xs text-[#605A57] font-sans">
                        {tools.length > 0 ? `${countOf(tools.length, "tool")} · ` : ""}
                        {countOf(routes, "route")}
                      </span>
                    </summary>
                    <div className="flex flex-col gap-3 px-4 pb-4">
                      <div data-copy-ignore="" className="flex justify-end">
                        <SectionCopyButton title={group.title} />
                      </div>
                      {tools.length > 0 ? (
                        <Table
                          head={["MCP tool", "What it does"]}
                          rows={tools.map((tool) => [<Code key="n">{tool.name}</Code>, tool.does])}
                        />
                      ) : (
                        <P>No MCP tools for this — use REST.</P>
                      )}
                      <Table
                        head={["Method", "Path", "Body / query / result"]}
                        rows={group.endpoints.map((endpoint) => [
                          <MethodBadge key="m" method={endpoint.method} />,
                          <Code key="p">{endpoint.path}</Code>,
                          endpoint.alsoPost ? `${endpoint.detail} (POST works too)` : endpoint.detail,
                        ])}
                      />
                    </div>
                  </details>
                )
              })}
            </div>
          </Section>

          <Section id="troubleshooting" title="Troubleshooting">
            <Table
              head={["Symptom", "Cause", "Fix"]}
              rows={[
                ["Can't connect", "The app is closed or the switch is off", "Settings → Agents → AI Control API"],
                [<Code key="c">terminalStarted: false</Code>, "The app window is closed (running in the background)", "Open the window — sessions are created by it"],
                [<Code key="c">promptPending: true</Code>, "The program is asking something first (often folder trust)", "Answer with keys; the prompt goes in by itself"],
                [<Code key="c">promptTyped: true</Code>, "The prompt was typed, but not confirmed as sent", "Read the screen; do not send it again"],
                [<Code key="c">promptSent: false</Code>, "The prompt did not go in (when neither promptPending nor promptTyped is there) — note says why", "Read the screen, then send it"],
                ["Port already in use", "Another process holds the port", "Pick another port in Settings, then re-run the MCP command"],
                ["Setting is missing", "App older than v1.9.0", "Update CLI Manager"],
                [<Code key="c">404 no_route</Code>, "The app is older than the route you called", "Update CLI Manager — see the versions below"],
                [<Code key="c">404 template_not_found</Code>, "No saved template has that name or id", "Run GET /v1/templates, or pass command instead"],
              ]}
            />
            <P>The first app version that has each part of the API:</P>
            <Table
              head={["Version", "Added"]}
              rows={[
                ["v1.9", "The API, MCP and REST"],
                ["v1.11", "Reaches every session, not only the ones it opened"],
                ["v1.12", "X-Caller-Session, ephemeral and unregistered workspaces"],
                ["v1.18", "Inbox"],
                ["v1.21", "Session folders, related sessions, handTo"],
                ["v1.24", "Checklists"],
                ["v1.28", "Agent conversations"],
                ["v1.31", "Fork"],
                ["v1.34", "Autocron"],
                ["v1.37", "Queues, submitted: false, inbox Reply"],
                ["v1.38", "Role and tags, background Autocron sessions"],
                ["v1.40", "turns, loops and usage"],
                ["v1.45", "Remote hosts, adding and removing relations"],
                ["v1.47", "Adding, editing and removing remote hosts"],
                ["v1.48", "Plugins: list, log, feedback"],
                ["v1.49", "Sessions from other Macs"],
                ["v1.52", "On by default. Settings, Claude account"],
                ["v1.53", "Notices, bots, the Browser tab, checklist items as work, another Mac's API"],
                ["v1.56", "Plugins: install, restart, switch"],
                ["v1.58", "Bot webhooks"],
                ["v1.59", "close-owned-work"],
                ["v1.61", "Quick replies, keyboard shortcuts, starting loops, prompts with Claude Code's start command"],
                ["v1.62", "The group of your Macs"],
                ["v1.63", "Resources. The orchestrator field is gone"],
                ["v1.64", "409 screen_behind"],
                ["v1.65", "Text hooks, adding Macs to a group and previewing or removing a member"],
                ["v1.66", "Read-only copies of bot notes from other Macs in a group"],
                ["v1.67", "Hooks shared with a group of Macs, which messages Chat shows, checklist tags, notices that ask for a reply, pins"],
                ["v1.68", "Quick replies from another Mac, checklist stars, when a session was made and whether its terminal ever started"],
              ]}
            />
            <P>
              The design notes, costs and full contract live in the{" "}
              <a
                href="https://github.com/woorichicken/CLI_manager/blob/main/docs/architecture/control-api.md"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#37322F]"
              >
                control-api.md
              </a>{" "}
              architecture doc on GitHub.
            </P>
          </Section>
        </article>
      </div>
    </PageWrapper>
  )
}
