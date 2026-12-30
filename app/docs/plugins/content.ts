// 「Writing a plugin」 본문 — 영어 · 한국어 두 벌. 화면 코드(view.tsx · diagram.tsx)는 글을 갖지 않는다.
// 글 안의 `코드` 는 코드 모양으로, [글](href:/경로) 는 사이트 안 링크로 그린다(view.tsx 의 Rich).
// 정본은 CLI Manager 저장소의 docs/architecture/plugins.md(계약) · docs/decisions/0016(신뢰 모델) · tests/fixtures/plugins/hello-todos(예제).
// 기준: 앱 1.40.0(2026-11-30), 「Panel feedback」 은 앱 1.48.0, `usage` 는 1.65.0, `mentions.trigger` 는 1.55, API 설치·재시작은 1.56 — 폰의 메뉴는 1.66.0이고, 1.68.0(2026-12-30)과 대조했다. 정본에 없는 동작은 쓰지 않는다.
import type { DocsNavGroup } from "../ai-control-api/docs-sidebar"
import {
  MANIFEST_FULL,
  MENTION_ROWS,
  MINI_HTML,
  MINI_MANIFEST,
  MINI_PANEL_JS,
  MINI_SERVER,
  MINI_TREE,
  PANEL_CALL,
  PROTOCOL_LINES,
  USAGE_ANSWER,
  USAGE_MANIFEST,
} from "./code"

export type Lang = "en" | "ko"
export const LANGS: Lang[] = ["en", "ko"]

/** 그림의 한 점(상자 · 화살표) — 누르면 그림 아래에 이 설명이 열린다 */
export type Point = { id: string; label: string; body: string[] }
export type Table = { head: string[]; rows: string[][] }

export type Block =
  | { kind: "p"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "table"; data: Table }
  | { kind: "code"; code: string; caption?: string }
  | { kind: "diagram" }

export type SectionContent = { id: string; title: string; blocks: Block[] }

export type Content = {
  ui: {
    back: string
    hint: string
    memo: string
    memoPlaceholder: string
    copy: string
    copied: string
    copyAll: (n: number) => string
    noMemos: string
    memoNote: string
  }
  title: string
  lead: string
  nav: DocsNavGroup[]
  sections: SectionContent[]
  diagram: {
    title: string
    caption: string
    folder: [string, string]
    server: [string, string]
    panel: [string, string]
    mentions: [string, string]
    usage: [string, string]
    app: [string, string]
    switches: [string, string]
    points: Point[]
  }
}

const en: Content = {
  ui: {
    back: "← Docs",
    hint: "Tap a box or an arrow — its explanation opens below.",
    memo: "Memo",
    memoPlaceholder: "Your note — kept in this browser only",
    copy: "Copy",
    copied: "Copied",
    copyAll: (n) => `Copy memos (${n})`,
    noMemos: "No memos yet",
    memoNote: "Memos stay in this browser. Copy them to paste into a chat with your agent.",
  },
  title: "Writing a plugin",
  lead:
    "A plugin is a folder that adds a panel, an @ menu group or usage numbers to CLI Manager. A small server process answers it; you ship plain JavaScript and HTML — no build step runs on the app's side.",
  nav: [
    { label: "Start", items: [
      { id: "what", label: "What a plugin is" },
      { id: "before", label: "Before you start" },
    ] },
    { label: "The parts", items: [
      { id: "manifest", label: "Manifest" },
      { id: "server", label: "Server protocol" },
      { id: "panel", label: "Panel" },
      { id: "mentions", label: "@ mentions" },
      { id: "usage", label: "Usage numbers" },
      { id: "feedback", label: "Panel feedback" },
    ] },
    { label: "Ship it", items: [
      { id: "install", label: "Install and test" },
      { id: "github", label: "Share via GitHub" },
      { id: "safety", label: "Safety" },
      { id: "minimal", label: "A minimal plugin" },
    ] },
  ],
  sections: [
    {
      id: "what",
      title: "What a plugin is",
      blocks: [
        { kind: "p", text: "A plugin is a folder with a `climanager-plugin.json` file. It can have four parts, and each one is optional:" },
        { kind: "diagram" },
        {
          kind: "table",
          data: {
            head: ["Part", "What it does", "Runs where"],
            rows: [
              ["`server`", "Answers method calls — from the `@` menu and from the panel.", "A process beside the app: the app's own executable running as Node 22, with your account's rights."],
              ["`panel`", "A page shown as a tab in the main tab row, or beside a session in split view.", "A sandboxed frame on `climanager-plugin://` — opaque origin, no `window.api`."],
              ["`mentions`", "A group in the Chat `@` menu. Picking a row puts its `text` in the message box.", "Answered by the server's `mentions.search`."],
              ["`usage`", "Usage numbers for the Mac status bar and for the usage list on the Mac and the phone (1.65+).", "Answered by the server's `usage.read`; the app draws them."],
            ],
          },
        },
        { kind: "p", text: "The plugin decides which parts it has: leave out `mentions` and it has no `@` group, leave out `panel` and there is no panel. `mentions` and `usage` need a `server`." },
      ],
    },
    {
      id: "before",
      title: "Before you start",
      blocks: [
        {
          kind: "bullets",
          items: [
            "CLI Manager **1.40.0 or newer** — the first version with plugins.",
            "Panels are on the Mac only. From app 1.66.0, the phone’s message box has the `@` groups and character menus of the Mac it is connected to. What you pick is put in the box and not sent by itself.",
            "**Settings › Plugins is off by default.** With that global switch off there is no plugin process, timer or listener. Turn it on. A plugin you install is already on; its own switch is there to turn it off.",
            "Nothing installs itself and nothing is built for you: no `npm install`, no build, no install script runs. A plugin ships exactly what it runs.",
            "Building it with an agent? `npx skills add woorichicken/skills@climanager-plugin -g` installs a skill that makes the folder and checks it.",
          ],
        },
      ],
    },
    {
      id: "manifest",
      title: "Manifest",
      blocks: [
        { kind: "p", text: "`climanager-plugin.json` sits at the top of the plugin folder. It must be a plain file, not a symbolic link, of at most 256 KB. A typical one:" },
        { kind: "code", code: MANIFEST_FULL, caption: "climanager-plugin.json" },
        {
          kind: "table",
          data: {
            head: ["Field", "Rule"],
            rows: [
              ["`id`", "2–40 characters of `a-z 0-9 -`, starting with a letter or digit. Unique among installed plugins — a second install of the same id is refused."],
              ["`requires.climanager`", "`>=x.y.z`, `^x.y.z` or `x.y.z`. If the app does not meet it, the plugin stays off and Settings says why."],
              ["`server`", "A `.js` `.mjs` `.cjs` file (or a type-strippable `.ts` `.mts` `.cts`) inside the folder, not in a dot folder. No `npm install` or build runs — ship bundled output."],
              ["`panel.entry`", "An `.html` file inside the folder. `panel.title` is the panel's name."],
              ["`mentions`", "Needs a `server`. `mentions.title` names the group in the `@` menu."],
              ["`mentions.trigger`", "One character that opens this plugin's own menu in place of `@`: `&` `%` `+` `=` `^` `;` or `|` (1.55+). Left out: the `@` menu. Any other character is refused, because an agent already uses it."],
              ["`usage`", "Needs a `server`. `usage.title` is required, up to 40 characters. Set `requires.climanager` to `>=1.65.0`."],
              ["`network`", "Where the plugin's data goes: `host` (meaning https), `https://host[:port]`, or `http://localhost` / `http://127.0.0.1[:port]`. Up to 16. Shown before install, and used as the panel's `connect-src`."],
              ["`feedback`", "`true` or `false` (anything else is refused). Left out: on for a plugin installed from a folder, off for one pinned from GitHub — see «Panel feedback» below."],
            ],
          },
        },
      ],
    },
    {
      id: "server",
      title: "Server protocol",
      blocks: [
        { kind: "p", text: "The server talks to the app over stdin and stdout, one JSON object per line. The app writes `{\"id\":1,\"method\":\"…\",\"params\":…}`; you answer with `{\"id\":1,\"result\":…}` or `{\"id\":1,\"error\":{\"message\":\"…\"}}`." },
        { kind: "code", code: PROTOCOL_LINES },
        { kind: "p", text: "Anything else on stdout, and everything on stderr, is the plugin's log — the last 200 lines, shown in Settings and readable by an agent. Errors the panel throws land there too, marked `[panel]`." },
        {
          kind: "table",
          data: {
            head: ["Method the app calls", "Params", "Answer"],
            rows: [
              ["`mentions.search`", "`{ query, session: { id, name, cwd } | null }`", "`[{ id?, label, detail?, text? }]` — at most 8 used, one line each, `text` defaults to `label` (300 characters)."],
              ["`usage.read`", "`{}`", "`{ readAt, services }` — see «Usage numbers» below."],
              ["anything else", "What the panel sent", "What the panel gets back."],
            ],
          },
        },
        {
          kind: "bullets",
          items: [
            "`mentions.search` gets **1.5 seconds**. A late, failing or misshapen answer leaves your group out for that keystroke.",
            "A panel call and `usage.read` get **15 seconds**.",
            "Environment: `CLIMANAGER_PLUGIN_ID`, `CLIMANAGER_PLUGIN_DIR` (its folder), `CLIMANAGER_PLUGIN_DATA` (a folder for what it keeps), `CLIMANAGER_APP_VERSION`. The working directory is the plugin's folder.",
            "If the server exits, it is restarted after 0.5 seconds, up to three times within a minute. The fourth exit turns the plugin off, and Settings shows the reason and the log.",
            "**End when stdin closes.** Turning a plugin off sends SIGTERM (SIGKILL 2 seconds later); quitting the app sends SIGKILL at once. If the app itself is killed, a closed stdin is the only sign — a `readline` loop on stdin ends by itself, but a server with timers must exit on its own.",
            "TypeScript runs as is (Node 22's type stripping). Importing packages needs a bundle or a shipped `node_modules`.",
          ],
        },
      ],
    },
    {
      id: "panel",
      title: "Panel",
      blocks: [
        { kind: "p", text: "The panel is an HTML page in your folder. The app puts a bridge in front of it, so the page can ask its own server:" },
        { kind: "code", code: PANEL_CALL },
        {
          kind: "bullets",
          items: [
            "The bridge calls **this plugin's** server only. The frame is bound to its plugin; a message cannot name another.",
            "A panel opens as a tab in the main tab row — from the plugin's own header button, the header 🧩 menu, or the split pane's tab button — or beside a session in split view. The tab covers the session area; the terminals keep their size underneath. It is not saved across a restart, and it closes when the plugin goes off.",
            "The frame is sandboxed: opaque origin, `parent.api` throws, no terminal input, no session list. `localStorage` and `sessionStorage` live in the page.",
            "App shortcuts for sessions, tabs, views, the sidebar and Settings still work while the panel has the keyboard. The page does not get those keys.",
            "Links do not navigate the frame. Its sources are the plugin's own folder, and `connect-src` is your `network` list.",
            "A web API that answers the `null` origin works straight from the page. A call that needs a key belongs in the server.",
          ],
        },
      ],
    },
    {
      id: "mentions",
      title: "@ mentions",
      blocks: [
        { kind: "p", text: "With a `mentions` entry in the manifest, the Chat `@` menu asks your server `mentions.search` on each keystroke. Answer with rows:" },
        { kind: "code", code: MENTION_ROWS },
        {
          kind: "bullets",
          items: [
            "Picking a row puts its `text` in the message box. If you leave `text` out, the `label` is used.",
            "With a `trigger` such as `&`, your server is asked only while `&` is typed, never for `@`. Plugins that share a character share the menu.",
            "The `@` menu's order is Sessions first, then plugins' groups in install order, then Files.",
            "The menu never waits for you: after 1.5 seconds, or on an error or a wrong shape, your group is skipped for that keystroke.",
          ],
        },
      ],
    },
    {
      id: "usage",
      title: "Usage numbers",
      blocks: [
        { kind: "p", text: "With a `usage` entry, the app asks your server `usage.read` and draws the answer in the Mac status bar and in the usage list on the Mac and the phone (1.65+). It needs a `server`, not a panel:" },
        { kind: "code", code: USAGE_MANIFEST, caption: "climanager-plugin.json" },
        { kind: "p", text: "Answer with this as the `result`:" },
        { kind: "code", code: USAGE_ANSWER },
        {
          kind: "bullets",
          items: [
            "The app uses one plugin: the first one installed that is on and has `usage`.",
            "The Mac bar asks when the app starts and every five minutes while the window is visible. Opening the list can ask too, so keep a recent reading instead of asking your provider each time.",
            "Times are ISO 8601 with a time zone. `resetsAt` is `null` when you do not know it. `\"services\": []` means there is nothing to show.",
            "If a read fails, the list shows your last good reading with its time and names your plugin as unavailable.",
            "Usage alerts and `/v1/usage` in the [AI Control API](href:/docs/ai-control-api) keep using the app's own numbers.",
          ],
        },
      ],
    },
    {
      id: "feedback",
      title: "Panel feedback",
      blocks: [
        { kind: "p", text: "Every panel gets a way for the person to point at a spot and say what is wrong with it, for whoever is fixing the plugin. You write nothing, or one line. (CLI Manager 1.48+.)" },
        {
          kind: "bullets",
          items: [
            "**On by default for a folder plugin**; **off for a GitHub pin** unless its manifest says `\"feedback\": true` — feedback kept on someone else's plugin has nobody to read it. `\"feedback\": false` turns it off.",
            "**The header button** — a speech bubble left of Reload, in the tab and in the split pane. With nothing kept it starts picking at once; otherwise it opens the list. Its badge counts the items not done yet.",
            "**From your own button**: `window.climanager.feedback.open()` starts the same pick. It only asks the window — the panel cannot save, list or change feedback, and with feedback off it does nothing.",
            "Picking: the element under the pointer is boxed, a click is swallowed (the page never sees it) and Esc cancels. Save keeps one item: the person's line, the element's CSS selector and first 200 characters, a picture of the spot, the plugin's last 20 log lines (secrets masked), the plugin's version, and a status — `open` → `working` → `done`.",
            "It is kept on this Mac only, outside the plugin's folder; the panel cannot read it. Removing a plugin keeps its feedback.",
          ],
        },
        { kind: "p", text: "An agent reads and answers it through the [AI Control API](href:/docs/ai-control-api):" },
        {
          kind: "table",
          data: {
            head: ["Route", "MCP tool", "What it does"],
            rows: [
              ["`GET /v1/plugins/:id/feedback?open=1`", "`plugin_feedback_list`", "The items not done yet — selector, text, picture path, log."],
              ["`POST /v1/plugins/:id/feedback/:fid/working`", "`plugin_feedback_working`", "Says an agent took it; the person's list shows «Agent working»."],
              ["`POST /v1/plugins/:id/feedback/:fid/done` `{ note }`", "`plugin_feedback_done`", "Marks it done with a one-line note of what changed. The person can Reopen it."],
            ],
          },
        },
        { kind: "p", text: "The loop: list → working → fix the plugin → restart it (`plugin_restart`, 1.56+, or Restart in Settings › Plugins) → done. `GET /v1/plugins` shows a `feedback` field on each plugin when the app has these routes." },
      ],
    },
    {
      id: "install",
      title: "Install and test",
      blocks: [
        {
          kind: "bullets",
          items: [
            "In **Settings › Plugins**, turn the global switch on, then choose **From a folder…** and pick your plugin folder.",
            "**An agent can ask for the install** (1.56+): `plugin_install` or `POST /v1/plugins/install` with `folder` or `repo` opens the same dialog on your screen and says an agent asked. Nothing is kept until you press Install. It can also restart a plugin and turn its switch on or off — see [AI Control API](href:/docs/ai-control-api#plugins).",
            "Before anything is kept, an approval dialog shows the warnings (the server's rights, `network`, where the plugin lives) and the file list. Cancel keeps nothing. A plugin can have up to 5,000 files and 200 MB.",
            "A folder plugin is used where it is. Edits apply on **Restart**. Removing it leaves your folder alone.",
            "Open the panel from its header button or the 🧩 menu, and type `@` in a Chat to see the group.",
            "If something is wrong, the plugin's row in Settings shows the reason it is off and the log — the last 200 lines of stderr and stray stdout.",
          ],
        },
      ],
    },
    {
      id: "github",
      title: "Share via GitHub",
      blocks: [
        { kind: "p", text: "Put the plugin in a repository, with `climanager-plugin.json` and the files it runs. Others install it from Settings › Plugins with any of these:" },
        {
          kind: "bullets",
          items: [
            "`owner/repo`",
            "`owner/repo@<commit or branch>`",
            "any github.com link — the repository page, `…/tree/<branch>`, `…/commit/<sha>`, `…/releases/tag/<tag>`, or the clone address",
          ],
        },
        {
          kind: "table",
          data: {
            head: ["From", "Kept at", "Remove"],
            rows: [
              ["A folder", "Where it is", "Leaves the folder"],
              ["GitHub", "`userData/plugins/<id>/<commit>`, without `.git`", "Deletes the copy"],
            ],
          },
        },
        {
          kind: "bullets",
          items: [
            "The app clones with the person's own `git` and pins one commit. What runs is that commit, not the branch.",
            "The GitHub field says under itself what the text would install — `github.com/<repo> · <ref or default branch>` — or why it refuses. Nothing is fetched while typing.",
            "**Check for update** compares the default branch's head with the pinned commit and shows the diff. **Update** moves the pin and keeps the plugin's place and switch.",
            "A cancelled or failed install leaves nothing behind, and a failed update keeps the old commit.",
            "Because nothing is built on install, a TypeScript plugin with imports must commit its bundled output.",
          ],
        },
        { kind: "p", text: "**Publish it** — anyone can, with no review. Add the GitHub topic `climanager-plugin` to the repository; every plugin with that topic is listed at `github.com/topics/climanager-plugin`, and CLI Manager 1.43+ lists it in Settings › Plugins › Browse (**Find plugins**), each row marked «Not reviewed»; **Install…** opens the same approval dialog." },
        {
          kind: "code",
          code: "gh repo edit <owner>/<repo> --add-topic climanager-plugin",
        },
        {
          kind: "bullets",
          items: [
            "Keep `climanager-plugin.json` at the **repository root** — the installer reads only the root. If the plugin's files live in a subfolder, point to them: `\"server\": \"plugin/server.mjs\"`, `\"panel\": { \"entry\": \"plugin/panel/index.html\" }`. The whole repository is copied, so imports inside it still work.",
            "Write the manifest `name` and `description` and the repository description **in English** — they are what people see in the list. Other languages can follow in the README.",
            "Give the README an install line (`owner/repo` in Settings › Plugins) and say what the plugin reaches; add a license.",
            "Listed plugins are not reviewed. People install them the same way — one pinned commit, with the warning and the file list before anything is kept.",
          ],
        },
      ],
    },
    {
      id: "safety",
      title: "Safety",
      blocks: [
        { kind: "p", text: "A plugin is trusted code you choose to run. The switch, the commit pin and the install warnings are what keep that a choice." },
        {
          kind: "bullets",
          items: [
            "**The server has your account's rights** — files, processes, network. It is not sandboxed.",
            "It does not get the AI Control API token. It may read the discovery file like any other process you run. See [AI Control API](href:/docs/ai-control-api).",
            "**The panel is the isolated part.** Its frame cannot reach `window.api`, type into a terminal or list sessions, and it can call only its own plugin's server. That stops a stray bug typing into a session; it is not a defence against a determined plugin, whose server can do more.",
            "**`network` is a disclosure, not a wall.** The install and update screens show it first, in a warning you accept, and the panel's `connect-src` allows exactly those origins. The server itself is not limited by it.",
            "Each enabled plugin with a server is one more process (about 56 MB resident for the test plugin).",
            "Install and update show you the manifest, the warnings and the files — and on an update, the diff from the commit you have — before anything is kept.",
            "A plugin whose `requires.climanager` range the app does not meet stays off, with the reason shown.",
            "This version does not let a plugin change what a session sends or opens.",
          ],
        },
      ],
    },
    {
      id: "minimal",
      title: "A minimal plugin",
      blocks: [
        { kind: "p", text: "This follows the `hello-todos` test plugin: three todos in the `@` menu and a panel that lists them. Make a folder like this:" },
        { kind: "code", code: MINI_TREE },
        { kind: "p", text: "**1. The manifest** — `climanager-plugin.json`:" },
        { kind: "code", code: MINI_MANIFEST },
        { kind: "p", text: "**2. The server** — `server.js` answers `mentions.search` and `todos.list`:" },
        { kind: "code", code: MINI_SERVER },
        { kind: "p", text: "**3. The panel** — `panel/index.html` and `panel/panel.js`:" },
        { kind: "code", code: MINI_HTML },
        { kind: "code", code: MINI_PANEL_JS },
        {
          kind: "bullets",
          items: [
            "**4. Install.** Settings › Plugins → turn the global switch on → From a folder… → pick `hello-todos` → read the approval dialog → Install.",
            "**5. Try the `@` menu.** In a Chat, type `@` and a letter from a todo (for example `rev`). The Todos group appears; pick a row and its `text` lands in the message box.",
            "**6. Try the panel.** Open it from the plugin's header button or the 🧩 menu. The three todos are listed.",
            "**7. Edit and Restart.** Change a label in `server.js`, then press Restart in Settings › Plugins. If the group is missing, read the log on the plugin's row.",
          ],
        },
      ],
    },
  ],
  diagram: {
    title: "How a plugin's parts fit",
    caption: "A plugin folder has up to four parts. Every call goes through the app.",
    folder: ["A plugin folder", "climanager-plugin.json"],
    server: ["server", "own process"],
    panel: ["panel", "sandboxed"],
    mentions: ["mentions", "@ menu"],
    usage: ["usage", "status bar"],
    app: ["CLI Manager", "relays every call"],
    switches: ["Two switches", "Settings › Plugins + the plugin's own"],
    points: [
      {
        id: "folder",
        label: "The plugin folder",
        body: [
          "A folder with `climanager-plugin.json`. The manifest names the parts it has, the `network` list and the app version it needs.",
          "A folder you install is used where it is; a GitHub plugin is copied into the app's data folder, pinned to one commit.",
        ],
      },
      {
        id: "server",
        label: "server — a process beside the app",
        body: [
          "The app starts it with its own executable as Node 22, so no `node` on your `PATH` is needed. It has your account's rights.",
          "It reads one JSON object per line on stdin and answers on stdout. It must end when stdin closes.",
        ],
      },
      {
        id: "panel",
        label: "panel — a sandboxed frame",
        body: [
          "Your HTML page, drawn on `climanager-plugin://` with an opaque origin. It has no `window.api` — it cannot type into a terminal.",
          "It reaches the app only through `window.climanager.call`, and only to its own plugin's server.",
        ],
      },
      {
        id: "mentions",
        label: "mentions — an @ menu group",
        body: [
          "While you type `@` in a Chat, the app asks the server `mentions.search`. The server has 1.5 seconds to answer with up to 8 rows.",
          "Picking a row puts its `text` in the message box.",
        ],
      },
      {
        id: "usage",
        label: "usage — numbers for the status bar",
        body: [
          "The app asks the server `usage.read` and draws the answer in the Mac status bar and in the usage list on the Mac and the phone (1.65+).",
          "The server has 15 seconds to answer.",
        ],
      },
      {
        id: "relay",
        label: "The app relays every call",
        body: [
          "The server and the panel never talk to each other directly. The panel's call goes to the app, which hands it to that plugin's server and returns the answer.",
          "A panel call and `usage.read` get 15 seconds; `mentions.search` gets 1.5.",
        ],
      },
      {
        id: "switches",
        label: "Two switches",
        body: [
          "Settings › Plugins is off by default. Nothing runs until it is on and the plugin's own switch is on too.",
          "With the global switch off there is no process, timer or listener for plugins at all.",
        ],
      },
    ],
  },
}

const ko: Content = {
  ui: {
    back: "← 문서",
    hint: "상자나 화살표를 누르면 아래에 설명이 열립니다.",
    memo: "메모",
    memoPlaceholder: "내 메모 — 이 브라우저에만 남습니다",
    copy: "복사",
    copied: "복사됨",
    copyAll: (n) => `메모 복사 (${n})`,
    noMemos: "아직 메모가 없습니다",
    memoNote: "메모는 이 브라우저에만 남습니다. 복사해서 에이전트와의 대화에 붙여 넣으세요.",
  },
  title: "플러그인 만들기",
  lead:
    "플러그인은 CLI Manager 에 패널, @ 메뉴 묶음, 사용량 숫자를 더하는 폴더입니다. 작은 서버 프로세스가 답하고, 만드는 쪽은 평범한 JavaScript 와 HTML 만 내면 됩니다. 앱 쪽에서 빌드는 돌지 않습니다.",
  nav: [
    { label: "시작", items: [
      { id: "what", label: "플러그인이란" },
      { id: "before", label: "시작하기 전에" },
    ] },
    { label: "구성 요소", items: [
      { id: "manifest", label: "매니페스트" },
      { id: "server", label: "서버 규약" },
      { id: "panel", label: "패널" },
      { id: "mentions", label: "@ 멘션" },
      { id: "usage", label: "사용량 숫자" },
      { id: "feedback", label: "패널 피드백" },
    ] },
    { label: "내보내기", items: [
      { id: "install", label: "설치와 시험" },
      { id: "github", label: "GitHub 으로 공유" },
      { id: "safety", label: "안전" },
      { id: "minimal", label: "가장 작은 플러그인" },
    ] },
  ],
  sections: [
    {
      id: "what",
      title: "플러그인이란",
      blocks: [
        { kind: "p", text: "플러그인은 `climanager-plugin.json` 파일이 든 폴더입니다. 구성 요소는 네 가지이고 모두 선택입니다." },
        { kind: "diagram" },
        {
          kind: "table",
          data: {
            head: ["구성 요소", "하는 일", "어디서 도나"],
            rows: [
              ["`server`", "`@` 메뉴와 패널이 보내는 메서드 호출에 답합니다.", "앱 옆의 별도 프로세스 — 앱 실행 파일을 Node 22 로 돌리며, 내 계정 권한 그대로입니다."],
              ["`panel`", "메인 탭 줄의 탭, 또는 분할 보기에서 세션 옆에 뜨는 페이지입니다.", "`climanager-plugin://` 위의 격리된 프레임 — 불투명 출처, `window.api` 없음."],
              ["`mentions`", "Chat `@` 메뉴의 묶음입니다. 줄을 고르면 그 `text` 가 입력칸에 들어갑니다.", "서버의 `mentions.search` 가 답합니다."],
              ["`usage`", "맥 상태 막대, 그리고 맥과 폰의 사용량 목록에 넣을 숫자입니다(1.65+).", "서버의 `usage.read` 가 답하고, 그리는 것은 앱입니다."],
            ],
          },
        },
        { kind: "p", text: "어떤 구성 요소를 둘지는 플러그인이 정합니다. `mentions` 를 빼면 `@` 묶음이 없고, `panel` 을 빼면 패널이 없습니다. `mentions` 와 `usage` 는 `server` 가 있어야 합니다." },
      ],
    },
    {
      id: "before",
      title: "시작하기 전에",
      blocks: [
        {
          kind: "bullets",
          items: [
            "CLI Manager **1.40.0 이상** — 플러그인이 처음 들어간 버전입니다.",
            "패널은 Mac 에서만 보입니다. 앱 1.66.0 부터 폰의 메시지 칸에서도 연결된 Mac 의 `@` 묶음과 글자 메뉴를 쓸 수 있습니다. 고른 것은 칸에 들어갈 뿐 저절로 보내지지 않습니다.",
            "**Settings › Plugins 는 기본으로 꺼져 있습니다.** 이 전체 스위치가 꺼져 있으면 플러그인 프로세스·타이머·리스너가 하나도 없습니다. 이 스위치를 켜세요. 설치한 플러그인은 이미 켜져 있고, 자기 스위치는 끌 때 씁니다.",
            "스스로 설치되는 것도, 앱이 대신 빌드해 주는 것도 없습니다. `npm install`·빌드·설치 스크립트가 돌지 않으니, 플러그인은 실행할 것을 그대로 담아 냅니다.",
            "에이전트로 만든다면 `npx skills add woorichicken/skills@climanager-plugin -g` 로 폴더를 만들고 검사하는 스킬을 설치할 수 있습니다.",
          ],
        },
      ],
    },
    {
      id: "manifest",
      title: "매니페스트",
      blocks: [
        { kind: "p", text: "`climanager-plugin.json` 은 플러그인 폴더 맨 위에 둡니다. 심볼릭 링크가 아닌 일반 파일이어야 하고 256 KB 까지입니다. 보통은 이렇게 씁니다." },
        { kind: "code", code: MANIFEST_FULL, caption: "climanager-plugin.json" },
        {
          kind: "table",
          data: {
            head: ["필드", "규칙"],
            rows: [
              ["`id`", "`a-z 0-9 -` 로 2~40자, 글자나 숫자로 시작. 설치된 플러그인 사이에서 유일해야 하며, 같은 id 를 또 설치하면 거절됩니다."],
              ["`requires.climanager`", "`>=x.y.z`, `^x.y.z`, `x.y.z`. 앱이 맞지 않으면 플러그인은 꺼진 채로 있고 Settings 가 이유를 보여 줍니다."],
              ["`server`", "폴더 안의 `.js` `.mjs` `.cjs`(또는 타입을 떼어 낼 수 있는 `.ts` `.mts` `.cts`) 파일. 점으로 시작하는 폴더 안은 안 됩니다. `npm install` 이나 빌드는 돌지 않으니 묶은 결과물을 내세요."],
              ["`panel.entry`", "폴더 안의 `.html` 파일. `panel.title` 이 패널 이름입니다."],
              ["`mentions`", "`server` 가 있어야 합니다. `mentions.title` 이 `@` 메뉴의 묶음 이름입니다."],
              ["`mentions.trigger`", "`@` 대신 이 플러그인만의 메뉴를 여는 글자 하나: `&` `%` `+` `=` `^` `;` `|`(1.55+). 빠지면 `@` 메뉴입니다. 다른 글자는 에이전트가 이미 쓰고 있어서 거절합니다."],
              ["`usage`", "`server` 가 있어야 합니다. `usage.title` 은 꼭 적어야 하고 40자까지입니다. `requires.climanager` 는 `>=1.65.0` 으로 적으세요."],
              ["`network`", "플러그인의 데이터가 가는 곳: `host`(https 를 뜻함), `https://host[:port]`, 또는 `http://localhost` / `http://127.0.0.1[:port]`. 16개까지입니다. 설치 전에 보여 주고, 패널의 `connect-src` 가 됩니다."],
              ["`feedback`", "`true` 또는 `false`(그 밖의 값은 거절). 빠지면 폴더로 설치한 플러그인은 켜짐, GitHub 에서 고정한 것은 꺼짐 — 아래 「패널 피드백」 참고."],
            ],
          },
        },
      ],
    },
    {
      id: "server",
      title: "서버 규약",
      blocks: [
        { kind: "p", text: "서버는 stdin · stdout 으로 앱과 말하며, 한 줄에 JSON 객체 하나입니다. 앱이 `{\"id\":1,\"method\":\"…\",\"params\":…}` 를 쓰면, 서버는 `{\"id\":1,\"result\":…}` 또는 `{\"id\":1,\"error\":{\"message\":\"…\"}}` 로 답합니다." },
        { kind: "code", code: PROTOCOL_LINES },
        { kind: "p", text: "stdout 의 그 밖의 줄과 stderr 전부는 플러그인의 로그입니다 — 마지막 200줄이 Settings 에 보이고 에이전트도 읽을 수 있습니다. 패널에서 난 오류도 `[panel]` 을 달고 여기 남습니다." },
        {
          kind: "table",
          data: {
            head: ["앱이 부르는 메서드", "인자", "답"],
            rows: [
              ["`mentions.search`", "`{ query, session: { id, name, cwd } | null }`", "`[{ id?, label, detail?, text? }]` — 최대 8개만 쓰고, 한 줄씩이며, `text` 를 빼면 `label`(300자)을 씁니다."],
              ["`usage.read`", "`{}`", "`{ readAt, services }` — 아래 「사용량 숫자」 참고."],
              ["그 밖의 모든 것", "패널이 보낸 값", "패널이 받는 값"],
            ],
          },
        },
        {
          kind: "bullets",
          items: [
            "`mentions.search` 는 **1.5초**를 줍니다. 늦거나, 실패하거나, 모양이 틀린 답이면 그 키 입력에서는 내 묶음이 빠집니다.",
            "패널 호출과 `usage.read` 는 **15초**를 줍니다.",
            "환경 변수: `CLIMANAGER_PLUGIN_ID`, `CLIMANAGER_PLUGIN_DIR`(플러그인 폴더), `CLIMANAGER_PLUGIN_DATA`(플러그인이 남길 것을 두는 폴더), `CLIMANAGER_APP_VERSION`. 작업 폴더는 플러그인 폴더입니다.",
            "서버가 끝나면 0.5초 뒤 다시 띄우며, 1분 안에 세 번까지입니다. 네 번째로 끝나면 플러그인을 끄고 Settings 가 이유와 로그를 보여 줍니다.",
            "**stdin 이 닫히면 끝내세요.** 플러그인을 끄면 SIGTERM(2초 뒤 SIGKILL)이 가고, 앱을 끄면 바로 SIGKILL 이 갑니다. 앱 자체가 죽으면 stdin 이 닫히는 것이 유일한 신호입니다 — stdin 의 `readline` 루프는 스스로 끝나지만, 타이머가 있는 서버는 직접 종료해야 합니다.",
            "TypeScript 는 그대로 돕니다(Node 22 의 타입 떼기). 패키지를 import 하려면 묶은 결과물이나 함께 낸 `node_modules` 가 필요합니다.",
          ],
        },
      ],
    },
    {
      id: "panel",
      title: "패널",
      blocks: [
        { kind: "p", text: "패널은 폴더 안의 HTML 페이지입니다. 앱이 페이지 앞에 다리를 놓아 주므로, 페이지가 자기 서버에 물을 수 있습니다." },
        { kind: "code", code: PANEL_CALL },
        {
          kind: "bullets",
          items: [
            "다리는 **이 플러그인의** 서버만 부릅니다. 프레임이 자기 플러그인에 묶여 있어 메시지로 다른 플러그인을 지목할 수 없습니다.",
            "패널은 메인 탭 줄의 탭으로 열립니다 — 플러그인 자기 헤더 버튼, 헤더 🧩 메뉴, 분할 칸의 탭 버튼 중 어느 쪽이든 — 또는 분할 보기에서 세션 옆에 열립니다. 탭은 세션 영역을 덮고 터미널은 그 밑에서 크기를 지킵니다. 재시작하면 저장되지 않고, 플러그인이 꺼지면 닫힙니다.",
            "프레임은 격리돼 있습니다: 불투명 출처, `parent.api` 는 오류, 터미널 입력·세션 목록 없음. `localStorage` · `sessionStorage` 는 페이지 안에 있습니다.",
            "패널에 커서가 있어도 세션·탭·보기·사이드바·Settings 단축키는 앱이 받습니다. 그 키는 페이지에 가지 않습니다.",
            "링크를 눌러도 프레임이 이동하지 않습니다. 소스는 플러그인 자기 폴더이고, `connect-src` 는 `network` 목록입니다.",
            "`null` 출처에 답하는 웹 API 는 페이지에서 바로 부를 수 있습니다. 키가 필요한 호출은 서버에 두세요.",
          ],
        },
      ],
    },
    {
      id: "mentions",
      title: "@ 멘션",
      blocks: [
        { kind: "p", text: "매니페스트에 `mentions` 가 있으면, Chat 에서 `@` 를 치는 동안 키 입력마다 앱이 서버에 `mentions.search` 를 묻습니다. 줄을 돌려주세요." },
        { kind: "code", code: MENTION_ROWS },
        {
          kind: "bullets",
          items: [
            "줄을 고르면 그 `text` 가 입력칸에 들어갑니다. `text` 를 빼면 `label` 이 쓰입니다.",
            "`&` 같은 `trigger` 를 두면 `&` 를 칠 때만 서버에 묻고 `@` 에는 나오지 않습니다. 같은 글자를 쓰는 플러그인은 메뉴를 함께 씁니다.",
            "`@` 메뉴의 순서는 Sessions, 그다음 플러그인 묶음(설치한 순서), 그다음 Files 입니다.",
            "메뉴는 서버를 기다려 주지 않습니다. 1.5초가 지났거나 오류가 났거나 모양이 틀리면 그 키 입력에서는 내 묶음을 건너뜁니다.",
          ],
        },
      ],
    },
    {
      id: "usage",
      title: "사용량 숫자",
      blocks: [
        { kind: "p", text: "매니페스트에 `usage` 가 있으면 앱이 서버에 `usage.read` 를 묻고, 그 답을 맥 상태 막대와 맥·폰의 사용량 목록에 그립니다(1.65+). `server` 는 있어야 하고 패널은 없어도 됩니다." },
        { kind: "code", code: USAGE_MANIFEST, caption: "climanager-plugin.json" },
        { kind: "p", text: "`result` 로 이렇게 답합니다." },
        { kind: "code", code: USAGE_ANSWER },
        {
          kind: "bullets",
          items: [
            "앱은 플러그인 하나만 씁니다. 켜져 있고 `usage` 가 있는 것 가운데 먼저 설치한 것입니다.",
            "맥의 막대는 앱을 켤 때와 창이 보이는 동안 5분마다 묻습니다. 목록을 열 때도 물을 수 있으니, 그때마다 제공처에 묻지 말고 최근에 읽은 값을 두고 쓰세요.",
            "시각은 시간대가 든 ISO 8601 입니다. `resetsAt` 을 모르면 `null` 을 넣습니다. `\"services\": []` 는 보여 줄 것이 없다는 뜻입니다.",
            "읽기에 실패하면 목록은 마지막으로 읽은 값을 그 시각과 함께 보여 주고, 내 플러그인을 쓸 수 없다고 적습니다.",
            "사용량 알림과 [AI Control API](href:/docs/ai-control-api) 의 `/v1/usage` 는 계속 앱이 직접 잰 숫자를 씁니다.",
          ],
        },
      ],
    },
    {
      id: "feedback",
      title: "패널 피드백",
      blocks: [
        { kind: "p", text: "모든 패널에는 사람이 화면의 한 곳을 짚고 무엇이 잘못됐는지 남기는 길이 있습니다 — 플러그인을 고치는 쪽이 읽습니다. 만드는 사람은 아무것도 안 쓰거나 한 줄만 씁니다. (CLI Manager 1.48+)" },
        {
          kind: "bullets",
          items: [
            "**폴더 플러그인은 기본 켜짐**, **GitHub 고정은 기본 꺼짐** — 매니페스트에 `\"feedback\": true` 가 있으면 켜집니다(남의 플러그인에 남긴 피드백은 읽을 사람이 없습니다). `\"feedback\": false` 로 끕니다.",
            "**머리 버튼** — 탭과 분할 화면의 Reload 왼쪽 말풍선. 남긴 것이 없으면 바로 짚기를 시작하고, 있으면 목록을 엽니다. 배지는 끝나지 않은 건수입니다.",
            "**패널 안 내 버튼에서**: `window.climanager.feedback.open()` 이 같은 짚기를 시작합니다. 창에 부탁만 할 뿐 패널은 피드백을 저장·조회·변경하지 못하고, 피드백이 꺼져 있으면 아무 일도 하지 않습니다.",
            "짚기: 포인터 아래 요소에 상자가 그려지고, 클릭은 페이지에 가지 않으며, Esc 로 취소합니다. 저장하면 한 건 — 사람의 한 줄, 요소의 CSS 선택자와 첫 200자, 그 자리 그림, 그때 플러그인 로그 20줄(비밀값 가림), 플러그인 판, 상태 `open` → `working` → `done`.",
            "이 Mac 에만, 플러그인 폴더 밖에 저장되고 패널은 읽지 못합니다. 플러그인을 지워도 피드백은 남습니다.",
          ],
        },
        { kind: "p", text: "에이전트는 [AI Control API](href:/docs/ai-control-api) 로 읽고 답합니다:" },
        {
          kind: "table",
          data: {
            head: ["경로", "MCP 도구", "하는 일"],
            rows: [
              ["`GET /v1/plugins/:id/feedback?open=1`", "`plugin_feedback_list`", "끝나지 않은 건 — 선택자·글자·그림 경로·로그."],
              ["`POST /v1/plugins/:id/feedback/:fid/working`", "`plugin_feedback_working`", "에이전트가 집었다고 알림 — 사람 목록에 「Agent working」."],
              ["`POST /v1/plugins/:id/feedback/:fid/done` `{ note }`", "`plugin_feedback_done`", "무엇을 바꿨는지 한 줄과 함께 끝냄. 사람이 Reopen 할 수 있습니다."],
            ],
          },
        },
        { kind: "p", text: "순서: 목록 → working → 플러그인 고치기 → 다시 시작(`plugin_restart`, 1.56+, 또는 Settings › Plugins 의 Restart) → done. 이 경로가 있는 앱이면 `GET /v1/plugins` 의 각 플러그인에 `feedback` 칸이 있습니다." },
      ],
    },
    {
      id: "install",
      title: "설치와 시험",
      blocks: [
        {
          kind: "bullets",
          items: [
            "**Settings › Plugins** 에서 전체 스위치를 켜고, **From a folder…** 로 플러그인 폴더를 고릅니다.",
            "**에이전트가 설치를 부탁할 수도 있습니다**(1.56+). `plugin_install` 이나 `POST /v1/plugins/install` 에 `folder` 또는 `repo` 를 주면 같은 창이 내 화면에 뜨고 에이전트가 부탁했다고 적힙니다. Install 을 누르기 전에는 아무것도 남지 않습니다. 플러그인을 다시 시작하고 켜고 끄는 것도 할 수 있습니다 — [AI Control API](href:/docs/ai-control-api#plugins).",
            "무엇이든 남기기 전에 승인 창이 경고(서버 권한, `network`, 플러그인이 있는 곳)와 파일 목록을 보여 줍니다. Cancel 하면 아무것도 남지 않습니다. 파일 5,000개, 200 MB 까지 설치할 수 있습니다.",
            "폴더 플러그인은 그 자리에서 씁니다. 고친 내용은 **Restart** 하면 적용됩니다. 제거해도 내 폴더는 그대로 둡니다.",
            "헤더 버튼이나 🧩 메뉴에서 패널을 열고, Chat 에서 `@` 를 쳐서 묶음을 확인합니다.",
            "잘 안 되면 Settings 의 그 플러그인 줄이 꺼진 이유와 로그(stderr 와 엉뚱하게 나온 stdout 의 마지막 200줄)를 보여 줍니다.",
          ],
        },
      ],
    },
    {
      id: "github",
      title: "GitHub 으로 공유",
      blocks: [
        { kind: "p", text: "플러그인을 저장소에 두세요 — `climanager-plugin.json` 과 실행할 파일을 함께. 다른 사람은 Settings › Plugins 에서 아래 중 아무 형식으로 설치합니다." },
        {
          kind: "bullets",
          items: [
            "`owner/repo`",
            "`owner/repo@<커밋 또는 브랜치>`",
            "github.com 링크 아무거나 — 저장소 페이지, `…/tree/<branch>`, `…/commit/<sha>`, `…/releases/tag/<tag>`, clone 주소",
          ],
        },
        {
          kind: "table",
          data: {
            head: ["설치 방법", "보관 위치", "제거하면"],
            rows: [
              ["폴더", "그 자리", "폴더는 그대로 둠"],
              ["GitHub", "`userData/plugins/<id>/<commit>` (`.git` 없이)", "복사본을 지움"],
            ],
          },
        },
        {
          kind: "bullets",
          items: [
            "앱은 설치하는 사람의 `git` 으로 clone 하고 커밋 하나에 고정합니다. 도는 것은 브랜치가 아니라 그 커밋입니다.",
            "GitHub 입력칸은 그 글이 무엇을 설치할지 — `github.com/<repo> · <ref 또는 기본 브랜치>` — 또는 왜 거절하는지를 칸 아래에 알려 줍니다. 글을 치는 동안 아무것도 받아 오지 않습니다.",
            "**Check for update** 는 기본 브랜치의 맨 끝을 고정한 커밋과 비교해 차이(diff)를 보여 줍니다. **Update** 는 고정을 옮기고 플러그인의 자리와 스위치는 그대로 둡니다.",
            "취소하거나 실패한 설치는 아무것도 남기지 않고, 실패한 업데이트는 옛 커밋을 지킵니다.",
            "설치 때 빌드하지 않으므로, import 가 있는 TypeScript 플러그인은 묶은 결과물을 커밋해야 합니다.",
          ],
        },
        { kind: "p", text: "**게시하기** — 누구나, 검토 없이 할 수 있습니다. 저장소에 GitHub topic `climanager-plugin` 을 달면 됩니다. 그 topic 이 달린 플러그인은 `github.com/topics/climanager-plugin` 에 모이고, CLI Manager 1.43 부터는 Settings › Plugins › Browse(**Find plugins**)에도 나옵니다. 줄마다 «Not reviewed» 표시가 붙고, **Install…** 을 누르면 같은 승인 창이 뜹니다." },
        {
          kind: "code",
          code: "gh repo edit <owner>/<repo> --add-topic climanager-plugin",
        },
        {
          kind: "bullets",
          items: [
            "`climanager-plugin.json` 은 **저장소 맨 위**에 둡니다 — 설치기는 맨 위만 읽습니다. 플러그인 파일이 하위 폴더에 있으면 경로로 가리키세요: `\"server\": \"plugin/server.mjs\"`, `\"panel\": { \"entry\": \"plugin/panel/index.html\" }`. 저장소 전체가 복사되므로 저장소 안의 import 는 그대로 됩니다.",
            "매니페스트의 `name`·`description` 과 저장소 설명은 **영어로** 씁니다 — 목록에 보이는 글입니다. 다른 언어는 README 에 이어 쓰면 됩니다.",
            "README 에 설치 한 줄(Settings › Plugins 에 `owner/repo`)과 플러그인이 닿는 곳을 적고, 라이선스를 답니다.",
            "목록의 플러그인은 검토를 거치지 않습니다. 설치는 똑같이 — 커밋 하나에 고정하고, 무엇이든 남기기 전에 경고와 파일 목록을 보여 줍니다.",
          ],
        },
      ],
    },
    {
      id: "safety",
      title: "안전",
      blocks: [
        { kind: "p", text: "플러그인은 내가 골라서 돌리는 신뢰 코드입니다. 스위치, 커밋 고정, 설치 경고가 그것을 「내 선택」으로 지켜 줍니다." },
        {
          kind: "bullets",
          items: [
            "**서버는 내 계정 권한을 그대로 가집니다** — 파일, 프로세스, 네트워크. 격리돼 있지 않습니다.",
            "AI Control API 토큰은 받지 못합니다. 다만 내가 돌리는 다른 프로세스처럼 발견 파일은 읽을 수 있습니다. [AI Control API](href:/docs/ai-control-api) 를 보세요.",
            "**격리되는 쪽은 패널입니다.** 패널 프레임은 `window.api` 에 닿거나, 터미널에 입력하거나, 세션 목록을 볼 수 없고, 자기 플러그인의 서버만 부를 수 있습니다. 버그로 세션에 글이 잘못 입력되는 것은 막지만, 작정한 플러그인을 막는 장치는 아닙니다 — 그 서버는 더 많은 일을 할 수 있습니다.",
            "**`network` 는 벽이 아니라 공개입니다.** 설치·업데이트 화면이 먼저 보여 주고 내가 수락하는 경고이며, 패널의 `connect-src` 가 딱 그 출처만 허용합니다. 서버 자체는 이 목록으로 제한되지 않습니다.",
            "서버가 있는 플러그인은 켤 때마다 프로세스가 하나 더 늘어납니다(시험용 플러그인 기준 상주 메모리 약 56 MB).",
            "설치와 업데이트는 무엇이든 남기기 전에 매니페스트·경고·파일 목록을, 업데이트라면 지금 커밋과의 차이를 보여 줍니다.",
            "`requires.climanager` 범위를 앱이 맞추지 못하는 플러그인은 꺼진 채로 있고 이유가 보입니다.",
            "이 버전에서 플러그인은 세션이 보내는 것이나 여는 것을 바꿀 수 없습니다.",
          ],
        },
      ],
    },
    {
      id: "minimal",
      title: "가장 작은 플러그인",
      blocks: [
        { kind: "p", text: "시험용 플러그인 `hello-todos` 를 따라 합니다. `@` 메뉴에 할 일 셋, 그리고 그것을 나열하는 패널입니다. 폴더를 이렇게 만드세요." },
        { kind: "code", code: MINI_TREE },
        { kind: "p", text: "**1. 매니페스트** — `climanager-plugin.json`:" },
        { kind: "code", code: MINI_MANIFEST },
        { kind: "p", text: "**2. 서버** — `server.js` 가 `mentions.search` 와 `todos.list` 에 답합니다:" },
        { kind: "code", code: MINI_SERVER },
        { kind: "p", text: "**3. 패널** — `panel/index.html` 과 `panel/panel.js`:" },
        { kind: "code", code: MINI_HTML },
        { kind: "code", code: MINI_PANEL_JS },
        {
          kind: "bullets",
          items: [
            "**4. 설치.** Settings › Plugins → 전체 스위치 켜기 → From a folder… → `hello-todos` 고르기 → 승인 창 읽기 → Install.",
            "**5. `@` 메뉴 시험.** Chat 에서 `@` 와 할 일의 글자(예: `rev`)를 칩니다. Todos 묶음이 뜨고, 줄을 고르면 그 `text` 가 입력칸에 들어갑니다.",
            "**6. 패널 시험.** 플러그인 헤더 버튼이나 🧩 메뉴로 엽니다. 할 일 셋이 나열됩니다.",
            "**7. 고치고 Restart.** `server.js` 의 label 을 고친 뒤 Settings › Plugins 에서 Restart 를 누릅니다. 묶음이 안 보이면 그 플러그인 줄의 로그를 읽으세요.",
          ],
        },
      ],
    },
  ],
  diagram: {
    title: "플러그인 구성 요소가 맞물리는 모양",
    caption: "플러그인 폴더에는 구성 요소가 최대 넷 있고, 모든 호출은 앱을 거칩니다.",
    folder: ["플러그인 폴더", "climanager-plugin.json"],
    server: ["server", "프로세스"],
    panel: ["panel", "격리 화면"],
    mentions: ["mentions", "@ 메뉴"],
    usage: ["usage", "상태 막대"],
    app: ["CLI Manager", "모든 호출을 중계"],
    switches: ["스위치 둘", "Settings › Plugins + 플러그인 자기 것"],
    points: [
      {
        id: "folder",
        label: "플러그인 폴더",
        body: [
          "`climanager-plugin.json` 이 든 폴더입니다. 매니페스트가 가진 구성 요소, `network` 목록, 필요한 앱 버전을 적습니다.",
          "폴더로 설치하면 그 자리에서 쓰고, GitHub 플러그인은 앱 데이터 폴더로 복사해 커밋 하나에 고정합니다.",
        ],
      },
      {
        id: "server",
        label: "server — 앱 옆의 프로세스",
        body: [
          "앱이 자기 실행 파일을 Node 22 로 써서 띄우므로 내 `PATH` 에 `node` 가 없어도 됩니다. 내 계정 권한 그대로입니다.",
          "stdin 에서 한 줄에 JSON 하나를 읽고 stdout 으로 답합니다. stdin 이 닫히면 끝나야 합니다.",
        ],
      },
      {
        id: "panel",
        label: "panel — 격리된 프레임",
        body: [
          "내 HTML 페이지를 불투명 출처로 `climanager-plugin://` 위에 그립니다. `window.api` 가 없어서 터미널에 입력할 수 없습니다.",
          "앱과는 `window.climanager.call` 로만 닿으며, 자기 플러그인의 서버에게만 갑니다.",
        ],
      },
      {
        id: "mentions",
        label: "mentions — @ 메뉴 묶음",
        body: [
          "Chat 에서 `@` 를 치는 동안 앱이 서버에 `mentions.search` 를 묻습니다. 서버는 1.5초 안에 최대 8줄로 답해야 합니다.",
          "줄을 고르면 그 `text` 가 입력칸에 들어갑니다.",
        ],
      },
      {
        id: "usage",
        label: "usage — 상태 막대의 숫자",
        body: [
          "앱이 서버에 `usage.read` 를 묻고, 그 답을 맥 상태 막대와 맥·폰의 사용량 목록에 그립니다(1.65+).",
          "서버는 15초 안에 답해야 합니다.",
        ],
      },
      {
        id: "relay",
        label: "앱이 모든 호출을 중계",
        body: [
          "서버와 패널은 서로 직접 말하지 않습니다. 패널의 호출은 앱으로 가고, 앱이 그 플러그인의 서버에 넘겨 답을 돌려줍니다.",
          "패널 호출과 `usage.read` 는 15초, `mentions.search` 는 1.5초를 받습니다.",
        ],
      },
      {
        id: "switches",
        label: "스위치 둘",
        body: [
          "Settings › Plugins 는 기본으로 꺼져 있습니다. 그것을 켜고 플러그인 자기 스위치도 켜야 돕니다.",
          "전체 스위치가 꺼져 있으면 플러그인용 프로세스·타이머·리스너가 아예 없습니다.",
        ],
      },
    ],
  },
}

export const CONTENT: Record<Lang, Content> = { en, ko }
