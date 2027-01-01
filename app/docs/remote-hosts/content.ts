// 「Remote hosts」 본문 — 영어 · 한국어 두 벌. 화면 코드(view.tsx)는 글을 갖지 않는다.
// 글 안의 `코드` 는 코드 모양으로, **굵게**, [글](href:/경로) 는 사이트 안 링크로 그린다(view.tsx 의 Rich).
// 정본은 CLI Manager 저장소의 docs/decisions/0021 · 0018 · docs/architecture/control-api.md 「Remote hosts」 · README 「Remote Hosts」.
// 기준: 앱 1.68.0(2026-12-30 — 폰의 별표는 docs/decisions/0032). 정본에 없는 동작은 쓰지 않는다. 예시의 호스트 이름·사용자·토큰 이름은 일부러 일반적인 값이다.
import type { DocsNavGroup } from "../ai-control-api/docs-sidebar"

export type Lang = "en" | "ko"
export const LANGS: Lang[] = ["en", "ko"]

export type Table = { head: string[]; rows: string[][] }

export type Block =
  | { kind: "p"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "steps"; items: string[] }
  | { kind: "table"; data: Table }
  | { kind: "code"; code: string; caption?: string }

export type SectionContent = { id: string; title: string; blocks: Block[] }

export type Content = {
  ui: {
    back: string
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
}

// ───────── 예시 코드 — 두 언어가 같이 쓴다 ─────────

const SSH_CONFIG = `Host my-server
  HostName build-box.example.com
  User dev
  Port 2222
  IdentityFile ~/.ssh/id_ed25519
  ProxyJump bastion`

const SSH_TEST = `ssh -o BatchMode=yes my-server 'echo ok'
# prints "ok" and nothing else — no password, no "yes/no" question`

const TOKEN_STEPS = `# 1. On a machine where you are logged in to Claude Code:
claude setup-token          # prints a token — copy it

# 2. On the host:
mkdir -p ~/.config/climanager-tokens
chmod 700 ~/.config/climanager-tokens
nano ~/.config/climanager-tokens/token-work     # paste the token, save
chmod 600 ~/.config/climanager-tokens/token-work`

const API_EXAMPLE = `curl -s "\${H[@]}" "$URL/v1/hosts"                      # the list in Settings — no ssh is run
curl -s "\${H[@]}" -X POST "$URL/v1/hosts/my-server/check"   # one ssh, up to ~25 s
curl -s "\${H[@]}" -d '{"name":"build-box","target":"me@build-box:2222","claudeAccount":{"mode":"aswap"}}' "$URL/v1/hosts"   # add (1.47+)
curl -s "\${H[@]}" -d '{"enabled":false}' "$URL/v1/hosts/build-box"          # edit — only the fields you send
curl -s "\${H[@]}" -X DELETE "$URL/v1/hosts/build-box"
curl -s "\${H[@]}" -d '{"path":"'$PWD'","command":"claude","host":"my-server","remoteCwd":"~/work/app","prompt":"run the tests"}' \\
  "$URL/v1/sessions"`

// ───────── English ─────────

const en: Content = {
  ui: {
    back: "← Docs",
    memo: "Memo",
    memoPlaceholder: "Your note — kept in this browser only",
    copy: "Copy",
    copied: "Copied",
    copyAll: (n) => `Copy memos (${n})`,
    noMemos: "No memos yet",
    memoNote: "Memos stay in this browser. Copy them to paste into a chat with your agent.",
  },
  title: "Remote hosts",
  lead:
    "Run a session on another machine over ssh. It keeps running there when your laptop closes or the connection drops, and it sits in the same lists as your local sessions, marked with the host.",
  nav: [
    { label: "Start", items: [
      { id: "what", label: "What it is" },
      { id: "before", label: "Before you start" },
    ] },
    { label: "Set up", items: [
      { id: "add", label: "Add a host" },
      { id: "check", label: "Check" },
      { id: "account", label: "Claude account" },
    ] },
    { label: "Use it", items: [
      { id: "open", label: "Open a session" },
      { id: "drops", label: "When the connection drops" },
      { id: "limits", label: "Limits" },
    ] },
    { label: "Reference", items: [
      { id: "api", label: "Control API" },
      { id: "trouble", label: "Troubleshooting" },
    ] },
  ],
  sections: [
    {
      id: "what",
      title: "What it is",
      blocks: [
        { kind: "p", text: "A **remote host** is a machine you can reach over ssh. A remote session looks like any other terminal in CLI Manager; your agent runs on the host. There are two kinds of host, and Settings lists them apart:" },
        {
          kind: "table",
          data: {
            head: ["In Settings › Remote hosts", "What it is", "Where a session runs"],
            rows: [
              ["**My Macs**", "Your own Macs, each with CLI Manager. They form one group and share notices, scheduled jobs, checklists, loops and the inbox.", "In that Mac's CLI Manager."],
              ["**Other servers**", "Any machine you reach over ssh. Nothing of CLI Manager has to be installed there.", "In tmux — or in CLI Manager, when the entry says so."],
            ],
          },
        },
        { kind: "p", text: "Typical reasons to use one:" },
        {
          kind: "bullets",
          items: [
            "Run agents on a stronger or always-on machine and watch them from your laptop.",
            "Keep a long task going while the laptop sleeps or changes networks.",
            "Use a Linux box (for example one with a GPU) for work your own machine cannot do.",
          ],
        },
        { kind: "p", text: "The session shows up in the sidebar, tabs, Work and Map like any other, with a small mark for the host. Status dots, the Control API's read/wait/input, and Chat all work on it." },
        { kind: "p", text: "Remote sessions arrived in **1.43**, the host list, **Check** and Claude accounts in **1.45**, sessions that run in another Mac's CLI Manager in **1.49**, and **My Macs** in **1.62**. Group changes through the API arrived in **1.65**." },
      ],
    },
    {
      id: "before",
      title: "Before you start",
      blocks: [
        {
          kind: "bullets",
          items: [
            "**ssh login without a prompt.** Use a key (an agent-loaded key works). Check runs ssh with `BatchMode`, so a password or host-key question fails instead of waiting. Test it first:",
          ],
        },
        { kind: "code", code: SSH_TEST, caption: "terminal" },
        {
          kind: "bullets",
          items: [
            "**tmux on the host** (recommended, for a server without CLI Manager). Without it the session still runs, but ends when the connection drops. CLI Manager uses its own tmux socket and an empty config, so your own tmux is left alone.",
            "**Your agent on the host** — Claude Code, Codex or another one — installed and on the login shell's `PATH`. Check tells you about Claude Code and Codex.",
            "**Keys, jump hosts and special options stay in `~/.ssh/config`.** The app's host list holds a name, a target, a folder and a few choices. CLI Manager never writes to your ssh config.",
          ],
        },
        { kind: "code", code: SSH_CONFIG, caption: "~/.ssh/config — then use my-server as the target" },
      ],
    },
    {
      id: "add",
      title: "Add a host",
      blocks: [
        {
          kind: "steps",
          items: [
            "Open **Settings › Remote hosts**.",
            "Under **Other servers**, press **Add server** — or, under **Import from ssh config**, press an alias to fill the form from it. The file is only read.",
            "Fill in **Name** (what you will see in menus), **ssh target** and, if you like, **Default folder** on the host (blank means `~`).",
            "If that machine runs CLI Manager too, tick **Open new sessions in CLI Manager on this host**. CLI Manager has to be open there, with **Sessions from other Macs** on in Settings › Remote hosts. **Agent** is the one that starts when you send a Chat message to `&` and this host.",
            "Press **Add host**. The line under the fields shows the exact `ssh …` it will run, or says the target is not accepted.",
            "Press **Check** on the new row (next section).",
          ],
        },
        { kind: "p", text: "The target is one of four forms:" },
        {
          kind: "table",
          data: {
            head: ["Target", "Meaning"],
            rows: [
              ["`my-server`", "An alias from `~/.ssh/config`."],
              ["`dev@build-box`", "User and host."],
              ["`build-box:2222`", "Host and port."],
              ["`dev@build-box:2222`", "User, host and port. A port makes CLI Manager use ssh's URI form `ssh://dev@build-box:2222` everywhere."],
            ],
          },
        },
        { kind: "p", text: "User and host may use letters, digits and `. _ -` and cannot start with `-`; the port is 1–65535. The list holds up to 50 hosts, and changes are saved at once." },
        { kind: "p", text: "**Another Mac of yours?** Press **Add a Mac** under **My Macs** instead. Turn on Remote Login on that Mac first (System Settings › General › Sharing). You sign in to it once, a window lists what will change on each Mac, and nothing is changed before you press Add. After that every Mac in the group can open sessions on the others. **Remove from group…** takes one out again." },
        { kind: "p", text: "Each row under **Other servers** has an **on/off switch**, **Check**, **Edit** and **Delete** (press twice). **Turning a host off, editing it or deleting it only affects new sessions** — a session already open on it keeps running, reconnects after a drop and after an app restart, and ends the way it always did." },
      ],
    },
    {
      id: "check",
      title: "Check",
      blocks: [
        { kind: "p", text: "**Check** runs once, only when you press it: one ssh with `BatchMode=yes` and a 10-second connect limit (about 25 seconds in all), through the host's login shell. It shows:" },
        {
          kind: "table",
          data: {
            head: ["Line", "What it tells you", "If it is not green"],
            rows: [
              ["Connection", "ssh got through, and how long it took.", "Shows ssh's last line. Fix it in a terminal with `ssh <target>` first."],
              ["CLI Manager", "The CLI Manager version on the host and whether it can take sessions.", "Not installed is fine for a server that uses tmux. Otherwise the line says what is wrong there."],
              ["tmux", "The tmux version on the host.", "Not installed — sessions end when the connection drops."],
              ["Claude Code", "The `claude` version.", "Not installed or not on the login shell's `PATH`."],
              ["Codex", "The `codex` version.", "Same, if you use Codex there."],
              ["Claude login", "Whether Claude is logged in there, and how.", "On a Mac host this is usually «Not logged in» over ssh — see Claude account below."],
              ["Setup tokens", "The token files found on the host and whether each one logs in (✓ / ✗).", "None found is normal until you make one."],
            ],
          },
        },
        { kind: "p", text: "If the host is slow or the connection drops midway, Check shows what arrived. **Unknown** means no answer came for that line, and the API adds `\"incomplete\": true` (since **1.65**)." },
        { kind: "p", text: "For the Claude login, only a yes/no and the login method leave the host — not your email or organization." },
      ],
    },
    {
      id: "account",
      title: "Claude account",
      blocks: [
        { kind: "p", text: "Claude Code on a **Mac host** keeps its login in the macOS keychain, and the keychain is locked over ssh. So Claude there reports «Not logged in» even though you are logged in at its keyboard. The fix is a **setup token** that the session reads on the host. A Linux host that Check already shows as logged in does not need one." },
        { kind: "p", text: "Each host chooses one of three options (**Edit › Claude account**):" },
        {
          kind: "table",
          data: {
            head: ["Option", "What a new session does"],
            rows: [
              ["None — the host's own login", "Nothing extra. Use this when Check shows «Logged in»."],
              ["One account", "Uses the token file `token-<name>` for the name you type."],
              ["Follow aswap on this Mac", "For people who use agent-swap: uses the account agent-swap has active on this Mac at that moment, read as its alias, which is the `<name>` of the token file."],
            ],
          },
        },
        { kind: "p", text: "Make a token and put it on the host. The token is a secret — paste it into the file with an editor instead of typing it into a command line:" },
        { kind: "code", code: TOKEN_STEPS, caption: "terminal" },
        {
          kind: "bullets",
          items: [
            "The name may use letters, digits, `_` and `-` (up to 64). One file per account.",
            "**The token never leaves the host.** The session reads the file there when it starts; CLI Manager stores only the name. Anyone who can read that folder as that user can read the token, so keep the permissions above.",
            "**The account is decided once, when the session is created.** Reattaching, reconnecting and restarting the app keep it. Changing the setting, or switching accounts in agent-swap, affects **new** sessions only.",
            "A missing file, or agent-swap not answering, never blocks the session: it opens without an account and says so in its first line. Check's **Setup tokens** line is the quick way to see which tokens exist and log in.",
            "To rotate a token, replace the file; sessions started afterwards use the new one.",
          ],
        },
      ],
    },
    {
      id: "open",
      title: "Open a session",
      blocks: [
        {
          kind: "steps",
          items: [
            "Press **New session** in the sidebar's tool row (under the header, above the list).",
            "Pick the project and what to run as usual, then choose the host under **Where**. With no host listed, **Add a remote host…** opens Settings › Remote hosts.",
            "Check **Folder on host** — it starts from the host's default folder, and you can change it for this one session. The project still decides where the session is filed in your sidebar.",
            "Press **Create**. A first prompt sent through the Control API, or with `&` in Chat, is typed once the agent's input box is on screen.",
          ],
        },
        { kind: "p", text: "Under **Session** you can instead **attach** to a tmux session that already runs on the host — one CLI Manager left there, or one of your own. Ending an attached session of your own detaches from it and leaves it running." },
        { kind: "p", text: "The host mark on the sidebar row and the tab is **teal** when connected, **amber** with a pulsing dot while it waits to reconnect, and **red** when ssh cannot get through at all. **Grey** means another Mac of yours does not answer: its sessions stay in the lists as they were last seen, read only, and **Retry** asks it again. The phone page shows the same tag." },
        { kind: "p", text: "Ending a session you opened from here (sidebar, tab, the API) also ends it on the host. A session opened on the other Mac itself only leaves this Mac's lists and keeps running there; the API answers `detached: true`. Closing the app, sleeping the Mac or losing the network ends no session." },
      ],
    },
    {
      id: "drops",
      title: "When the connection drops",
      blocks: [
        { kind: "p", text: "The agent keeps running on the host. CLI Manager keeps trying to connect again, on its own:" },
        {
          kind: "bullets",
          items: [
            "**In tmux**, tries come after 1, 2, 5, 5, 10, 10, 10 seconds, then every 30 seconds. A banner over the terminal shows how long ago the connection was lost and the next try; **Retry now** skips the wait.",
            "**In another Mac's CLI Manager**, tries come after 1, 2, 4, 8 and 16 seconds, then every 30 seconds.",
            "On wake from sleep, on unlock and when the network comes back, a tmux session retries at once. After a long sleep it drops a connection that only looks alive and redials, instead of waiting for ssh's keepalive.",
            "While it is not connected, text from the Control API, Chat and the phone is **refused** (409 `remote_disconnected`) so it can never land in a shell on this Mac. In a tmux session, keys you press in the terminal yourself are not blocked. In another Mac's CLI Manager, they are not sent until it is connected again, and the terminal says so.",
            "If the host itself restarted and lost the session, a notice says a new one started there.",
            "A wrong alias or a refused key shows as **red** — «Cannot reach …» — rather than waiting forever.",
          ],
        },
        { kind: "p", text: "After an app restart, remote sessions reconnect with their screen history, and nothing is typed again." },
      ],
    },
    {
      id: "limits",
      title: "Limits",
      blocks: [
        { kind: "p", text: "What the screen shows works the same as locally. Where a session needs files, they are the host's, not this Mac's:" },
        {
          kind: "bullets",
          items: [
            "**Chat** reads and sends for Claude Code, Codex, Antigravity and OpenCode on the host. All but Claude Code need Python 3.6 or newer there.",
            "Once its conversation is there, an agent session on a host opens in the view set by its template's **Open in**, or else in **Settings › Chat** (**Open new sessions in**). The view you choose afterwards is kept.",
            "In a remote Chat, a file you attach on the Mac is copied to the host, and a file link opens a copy fetched from the host. You cannot attach files to a remote session from the phone.",
            "**Reply in thread**, `@` file mentions and opening a path in Finder or an editor are off — each would act on this Mac, not on the host.",
            "File links open on the phone too, since **1.67**. The host needs Python 3. On a view-only phone they are plain text.",
            "The `/` menu lists the **host's own** skills and commands (read over ssh, kept 10 minutes), not this Mac's. In Codex, type `$` for skills (since **1.68**). Codex and OpenCode include skills from the project folder. For Claude Code, project skills and plugins are not read yet.",
                        "In a tmux session, output that tmux redraws instead of scrolling reaches the app's scrollback only as the final screen; tmux keeps the full history on the host.",
            "The phone page lists and shows remote sessions but cannot create them or edit hosts.",
            "On your phone, tap **More (⋯) › Starred** above the session list to read starred messages and notes. This includes remote sessions in the list. You can change stars and notes only on the Mac.",
          ],
        },
      ],
    },
    {
      id: "api",
      title: "Control API",
      blocks: [
        { kind: "p", text: "With the [AI Control API](href:/docs/ai-control-api#hosts) on, an agent can read the host list, run Check, open a session on a host, and add, edit or delete an entry. An agent can also add registered Macs that already connect to each other or remove a member. Removal deletes host entries on both sides. See [Your Macs](href:/docs/your-macs#remove)." },
        { kind: "code", code: API_EXAMPLE, caption: "REST (MCP: list_hosts, check_host, add_host, update_host, remove_host, open_session with host / remote_cwd)" },
        {
          kind: "bullets",
          items: [
            "`host` is looked up as id, then name (case ignored), then target. An entry that is on supplies its destination, its default folder and its Claude account.",
            "An entry that is **off** is refused with `409 host_disabled` — also when you pass its raw destination.",
            "A value that is in no entry is still used as a plain ssh destination, so existing scripts keep working. The list is what the app offers, not an allow-list.",
            "`remoteCwd` overrides the folder. A bad target answers `400 bad_remote`; an unknown host in `check` answers `404 unknown_host`.",
            "A session reports its `remote` — host, folder, and the chosen account as a name only. No token value passes through the API.",
            "Adding uses the same checks as Settings (no target that starts with `-`, no shell characters, ports 1–65535). A host the API added shows **Added by API** in Settings and `\"addedBy\": \"api\"` in the list. Deleting an entry leaves the sessions open there running.",
            "An entry that is a Mac of your group answers `409 in_group` when an agent tries to switch it off, point it elsewhere or delete it.",
            "If CLI Manager runs on the host with its API on, `/v1/hosts/<host>/api/…` (MCP `host_api`) reaches that Mac's own API through yours.",
          ],
        },
      ],
    },
    {
      id: "trouble",
      title: "Troubleshooting",
      blocks: [
        {
          kind: "table",
          data: {
            head: ["What you see", "Why, and what to do"],
            rows: [
              ["Check: «Not logged in» for Claude on a Mac host", "The keychain is locked over ssh. Make a setup token and choose **One account** — see Claude account."],
              ["«Not an ssh target this app accepts»", "Use one of the four target forms. Anything with spaces, shell characters or a leading `-` is refused on purpose. Put special options in `~/.ssh/config`."],
              ["Check: connection fails, or the mark is red", "Run `ssh <target>` in a terminal. A password or host-key question has to be answered once there; the app cannot answer it. Then Check again."],
              ["`409 host_disabled`", "The host is switched off in Settings › Remote hosts. Turn it on, or ask a person to."],
              ["A session starts without an account, first line says so", "The token file `token-<name>` is missing on the host, or agent-swap did not answer. Fix it and open a new session; the open one keeps what it started with."],
              ["Typing from an agent or the phone is refused (`remote_disconnected`)", "The session is not connected. Wait for the reconnect or press Retry now."],
              ["The mouse wheel or Ctrl-B stopped the agent from getting keys", "A tmux 3.8 default (mouse on) opened copy-mode. Fixed in **1.45**: update the app. The session's own options are now set explicitly."],
              ["«The session was not running … any more»", "The host restarted and lost the session; a new one was started."],
              ["Session ends when the connection drops", "The server has no tmux. Install it, then open a new session."],
            ],
          },
        },
      ],
    },
  ],
}

// ───────── 한국어 ─────────

const ko: Content = {
  ui: {
    back: "← 문서",
    memo: "메모",
    memoPlaceholder: "내 메모 — 이 브라우저에만 남습니다",
    copy: "복사",
    copied: "복사됨",
    copyAll: (n) => `메모 모두 복사 (${n})`,
    noMemos: "메모가 아직 없습니다",
    memoNote: "메모는 이 브라우저에만 남습니다. 복사해서 에이전트와의 대화에 붙여 넣으세요.",
  },
  title: "원격 호스트",
  lead:
    "다른 기계에서 ssh 로 세션을 돌립니다. 노트북을 닫거나 연결이 끊겨도 그쪽에서 계속 돌고, 로컬 세션과 같은 목록에 호스트 표시만 달고 나타납니다.",
  nav: [
    { label: "시작", items: [
      { id: "what", label: "무엇인가" },
      { id: "before", label: "시작하기 전에" },
    ] },
    { label: "설정", items: [
      { id: "add", label: "호스트 추가" },
      { id: "check", label: "Check" },
      { id: "account", label: "Claude 계정" },
    ] },
    { label: "사용", items: [
      { id: "open", label: "세션 열기" },
      { id: "drops", label: "연결이 끊기면" },
      { id: "limits", label: "한계" },
    ] },
    { label: "참고", items: [
      { id: "api", label: "Control API" },
      { id: "trouble", label: "문제 해결" },
    ] },
  ],
  sections: [
    {
      id: "what",
      title: "무엇인가",
      blocks: [
        { kind: "p", text: "**원격 호스트**는 ssh 로 닿는 기계입니다. 원격 세션은 CLI Manager 의 다른 터미널과 똑같이 보이고, 에이전트는 호스트에서 돕니다. 호스트는 두 가지이고 Settings 도 둘로 나눠 보여 줍니다." },
        {
          kind: "table",
          data: {
            head: ["Settings › Remote hosts 에서", "무엇인가", "세션이 도는 곳"],
            rows: [
              ["**My Macs**", "CLI Manager 를 쓰는 내 맥들. 한 그룹이 되어 공지·예약 작업·체크리스트·루프·인박스를 함께 씁니다.", "그 맥의 CLI Manager."],
              ["**Other servers**", "ssh 로 닿는 모든 기계. CLI Manager 를 설치하지 않아도 됩니다.", "tmux — 항목에서 고르면 그쪽 CLI Manager."],
            ],
          },
        },
        { kind: "p", text: "이럴 때 씁니다." },
        {
          kind: "bullets",
          items: [
            "더 센 기계나 늘 켜 둔 기계에서 에이전트를 돌리고, 노트북에서 지켜봅니다.",
            "노트북이 잠들거나 네트워크가 바뀌어도 긴 작업을 이어 갑니다.",
            "내 기계로는 안 되는 일을 리눅스 기계(예: GPU 가 있는 서버)에서 합니다.",
          ],
        },
        { kind: "p", text: "세션은 사이드바·탭·Work·Map 에 다른 세션과 똑같이 나오고 호스트 표시만 작게 붙습니다. 상태 점, Control API 의 읽기·기다리기·입력, Chat 이 그대로 됩니다." },
        { kind: "p", text: "원격 세션은 **1.43**, 호스트 목록·**Check**·Claude 계정은 **1.45**, 다른 맥의 CLI Manager 안에서 도는 세션은 **1.49**, **My Macs** 는 **1.62** 에 들어왔습니다. **1.65** 부터 API로 그룹을 변경할 수 있습니다." },
      ],
    },
    {
      id: "before",
      title: "시작하기 전에",
      blocks: [
        {
          kind: "bullets",
          items: [
            "**묻지 않는 ssh 로그인.** 키를 쓰세요(에이전트에 올린 키도 됩니다). Check 는 ssh 를 `BatchMode` 로 돌려서 비밀번호나 호스트 키 질문이 나오면 기다리지 않고 실패합니다. 먼저 이렇게 확인하세요.",
          ],
        },
        { kind: "code", code: SSH_TEST, caption: "터미널" },
        {
          kind: "bullets",
          items: [
            "**호스트의 tmux**(CLI Manager 가 없는 서버라면 권장). 없어도 세션은 돌지만 연결이 끊기면 같이 끝납니다. CLI Manager 는 자기 전용 tmux 소켓과 빈 설정을 쓰므로 내 tmux 는 건드리지 않습니다.",
            "**호스트의 에이전트** — Claude Code·Codex 등이 설치돼 있고 로그인 셸의 `PATH` 에 있어야 합니다. Claude Code 와 Codex 는 Check 가 알려 줍니다.",
            "**키·점프 호스트·특수 옵션은 `~/.ssh/config` 에 둡니다.** 앱의 호스트 목록은 이름·target·폴더와 몇 가지 선택만 갖고, ssh 설정 파일에는 쓰지 않습니다.",
          ],
        },
        { kind: "code", code: SSH_CONFIG, caption: "~/.ssh/config — target 으로 my-server 를 씁니다" },
      ],
    },
    {
      id: "add",
      title: "호스트 추가",
      blocks: [
        {
          kind: "steps",
          items: [
            "**Settings › Remote hosts** 를 엽니다.",
            "**Other servers** 에서 **Add server** 를 누릅니다. 아니면 **Import from ssh config** 아래의 별칭을 눌러 그 값으로 폼을 채웁니다(파일은 읽기만 합니다).",
            "**Name**(메뉴에 보일 이름), **ssh target**, 원하면 호스트의 **Default folder**(비우면 `~`)를 적습니다.",
            "그 기계도 CLI Manager 를 쓰면 **Open new sessions in CLI Manager on this host** 를 켭니다. 그쪽에서 CLI Manager 가 열려 있고 Settings › Remote hosts 의 **Sessions from other Macs** 가 켜져 있어야 합니다. **Agent** 는 Chat 에서 `&` 와 이 호스트로 메시지를 보낼 때 시작할 에이전트입니다.",
            "**Add host** 를 누릅니다. 입력칸 아래 줄이 실제로 돌 `ssh …` 를 보여 주거나, 받지 않는 target 이라고 알려 줍니다.",
            "새 줄의 **Check** 를 누릅니다(다음 절).",
          ],
        },
        { kind: "p", text: "target 은 네 가지 꼴입니다." },
        {
          kind: "table",
          data: {
            head: ["target", "뜻"],
            rows: [
              ["`my-server`", "`~/.ssh/config` 의 별칭."],
              ["`dev@build-box`", "사용자와 호스트."],
              ["`build-box:2222`", "호스트와 포트."],
              ["`dev@build-box:2222`", "사용자·호스트·포트. 포트가 있으면 CLI Manager 는 어디서나 ssh 의 URI 꼴 `ssh://dev@build-box:2222` 를 씁니다."],
            ],
          },
        },
        { kind: "p", text: "사용자와 호스트는 영문자·숫자·`. _ -` 만 쓰고 `-` 로 시작할 수 없으며, 포트는 1–65535 입니다. 호스트는 최대 50개이고, 바꾼 것은 바로 저장됩니다." },
        { kind: "p", text: "**내 다른 맥이라면** **My Macs** 의 **Add a Mac** 을 누르세요. 먼저 그 맥에서 원격 로그인을 켭니다(시스템 설정 › 일반 › 공유). 그 맥에 한 번 로그인하면 맥마다 무엇이 바뀌는지 창에 나오고, Add 를 누르기 전에는 아무것도 바뀌지 않습니다. 그 뒤로는 그룹의 맥끼리 서로 세션을 열 수 있습니다. **Remove from group…** 으로 다시 뺍니다." },
        { kind: "p", text: "**Other servers** 의 줄마다 **켜기/끄기 스위치**, **Check**, **Edit**, **Delete**(두 번 누름)가 있습니다. **끄거나 고치거나 지워도 새 세션에만 영향이 있습니다.** 이미 열린 세션은 그대로 돌고, 끊기면 다시 붙고, 앱을 다시 켜도 이어지며, 끝낼 때만 끝납니다." },
      ],
    },
    {
      id: "check",
      title: "Check",
      blocks: [
        { kind: "p", text: "**Check** 는 누를 때만 한 번 돕니다. ssh 한 번(`BatchMode=yes`, 연결 제한 10초, 전체 약 25초)으로 호스트의 로그인 셸에서 확인합니다." },
        {
          kind: "table",
          data: {
            head: ["줄", "알려 주는 것", "초록이 아니면"],
            rows: [
              ["Connection", "ssh 가 닿았는지, 걸린 시간.", "ssh 의 마지막 줄이 나옵니다. 먼저 터미널에서 `ssh <target>` 로 고치세요."],
              ["CLI Manager", "호스트의 CLI Manager 버전과 세션을 받을 수 있는지.", "tmux 를 쓰는 서버라면 Not installed 여도 됩니다. 그 밖에는 그 줄이 무엇이 문제인지 알려 줍니다."],
              ["tmux", "호스트의 tmux 버전.", "Not installed — 연결이 끊기면 세션도 끝납니다."],
              ["Claude Code", "`claude` 버전.", "설치 안 됨, 또는 로그인 셸의 `PATH` 에 없음."],
              ["Codex", "`codex` 버전.", "위와 같습니다. 거기서 Codex 를 쓰지 않으면 넘어가도 됩니다."],
              ["Claude login", "거기서 Claude 가 로그인돼 있는지와 방식.", "Mac 호스트는 ssh 로는 보통 «Not logged in» — 아래 Claude 계정을 보세요."],
              ["Setup tokens", "호스트에서 찾은 토큰 파일과 각각 로그인되는지(✓ / ✗).", "만들기 전에는 없는 것이 정상입니다."],
            ],
          },
        },
        { kind: "p", text: "호스트가 느리거나 중간에 연결이 끊기면 그때까지 받은 것을 보여 줍니다. **Unknown** 은 그 줄의 답을 받지 못했다는 뜻이고, API 는 `\"incomplete\": true` 를 붙입니다(**1.65** 부터)." },
        { kind: "p", text: "Claude 로그인에서 호스트 밖으로 나가는 것은 로그인 여부와 방식뿐이고, 이메일이나 조직은 나가지 않습니다." },
      ],
    },
    {
      id: "account",
      title: "Claude 계정",
      blocks: [
        { kind: "p", text: "**Mac 호스트**의 Claude Code 는 로그인을 macOS 키체인에 두는데, ssh 로 들어가면 키체인이 잠겨 있습니다. 그래서 그 기계 앞에서는 로그인돼 있어도 ssh 안의 Claude 는 «Not logged in» 이 됩니다. 해결은 세션이 호스트에서 읽는 **setup token** 입니다. Check 가 이미 로그인됨으로 보여 주는 리눅스 호스트는 필요 없습니다." },
        { kind: "p", text: "호스트마다 셋 중 하나를 고릅니다(**Edit › Claude account**)." },
        {
          kind: "table",
          data: {
            head: ["선택", "새 세션이 하는 일"],
            rows: [
              ["None — the host's own login", "아무것도 더 하지 않습니다. Check 가 «Logged in» 이면 이것을 씁니다."],
              ["One account", "입력한 이름의 토큰 파일 `token-<name>` 을 씁니다."],
              ["Follow aswap on this Mac", "agent-swap 을 쓰는 사람용: 그 순간 이 Mac 의 agent-swap 이 활성으로 둔 계정을 쓰며, 그 별칭이 토큰 파일의 `<name>` 입니다."],
            ],
          },
        },
        { kind: "p", text: "토큰을 만들어 호스트에 둡니다. 토큰은 비밀이니 명령줄에 치지 말고 편집기로 파일에 붙여 넣으세요." },
        { kind: "code", code: TOKEN_STEPS, caption: "터미널" },
        {
          kind: "bullets",
          items: [
            "이름은 영문자·숫자·`_`·`-` (64자까지), 계정마다 파일 하나입니다.",
            "**토큰은 호스트를 떠나지 않습니다.** 세션이 시작할 때 호스트에서 파일을 읽고, CLI Manager 는 이름만 저장합니다. 그 사용자로 그 폴더를 읽을 수 있는 사람은 토큰도 읽으니 위의 권한을 지키세요.",
            "**계정은 세션을 만들 때 한 번 정해집니다.** 다시 붙기·재연결·앱 재시작에도 그대로입니다. 설정을 바꾸거나 agent-swap 에서 계정을 바꿔도 **새** 세션부터 적용됩니다.",
            "파일이 없거나 agent-swap 이 답하지 못해도 세션은 막히지 않고, 계정 없이 열리며 첫 줄에 그렇게 알려 줍니다. Check 의 **Setup tokens** 줄로 어떤 토큰이 있고 로그인되는지 한눈에 봅니다.",
            "토큰을 바꾸려면 파일을 바꿉니다. 그 뒤에 시작한 세션부터 새 토큰을 씁니다.",
          ],
        },
      ],
    },
    {
      id: "open",
      title: "세션 열기",
      blocks: [
        {
          kind: "steps",
          items: [
            "사이드바 도구 줄(머리 줄 아래, 목록 위)의 **New session** 을 누릅니다.",
            "프로젝트와 실행할 것은 평소처럼 고르고 **Where** 에서 호스트를 고릅니다. 목록에 호스트가 없으면 **Add a remote host…** 가 Settings › Remote hosts 를 엽니다.",
            "**Folder on host** 를 확인합니다. 호스트의 기본 폴더로 채워지고, 이번 세션만 바꿀 수 있습니다. 사이드바 어디에 둘지는 프로젝트가 정합니다.",
            "**Create** 를 누릅니다. Control API 나 Chat 의 `&` 로 보낸 첫 프롬프트는 에이전트 입력칸이 화면에 뜬 뒤에 입력됩니다.",
          ],
        },
        { kind: "p", text: "**Session** 에서는 새로 만드는 대신 호스트에서 이미 도는 tmux 세션에 **붙을** 수도 있습니다 — CLI Manager 가 남겨 둔 것이든 내 것이든. 내 tmux 세션에 붙은 것을 끝내면 떼어낼 뿐 그 세션은 계속 돕니다." },
        { kind: "p", text: "사이드바 줄과 탭의 호스트 표시는 연결되면 **청록**, 다시 붙기를 기다리면 맥박 치는 점이 있는 **호박색**, ssh 가 아예 닿지 않으면 **빨강**입니다. **회색**은 내 다른 맥이 답하지 않는다는 뜻입니다. 그 맥의 세션은 마지막으로 본 모습 그대로 읽기만 되고, **Retry** 로 다시 물어봅니다. 폰 페이지에도 같은 표지가 보입니다." },
        { kind: "p", text: "여기서 연 세션을 끝내면(사이드바·탭·API) 호스트에서도 같이 끝납니다. 그 맥에서 직접 연 세션은 이 Mac 의 목록에서만 빠지고 거기서 계속 돌며, API 는 `detached: true` 로 답합니다. 앱을 닫거나 Mac 이 잠들거나 네트워크가 끊겨도 끝나지 않습니다." },
      ],
    },
    {
      id: "drops",
      title: "연결이 끊기면",
      blocks: [
        { kind: "p", text: "에이전트는 호스트에서 계속 돕니다. CLI Manager 는 알아서 다시 연결하려고 합니다." },
        {
          kind: "bullets",
          items: [
            "**tmux 세션**은 1·2·5·5·10·10·10초 뒤에, 그다음에는 30초마다 시도합니다. 터미널 위 띠에 끊긴 지 얼마나 됐는지와 다음 시도가 보이고, **Retry now** 가 기다림을 건너뜁니다.",
            "**다른 맥의 CLI Manager 에서 도는 세션**은 1·2·4·8·16초 뒤에, 그다음에는 30초마다 시도합니다.",
            "잠자기에서 깨거나, 화면 잠금을 풀거나, 네트워크가 돌아오면 tmux 세션은 바로 다시 시도합니다. 오래 잔 뒤에는 살아 있는 척하는 연결을 끊고 ssh keepalive 를 기다리지 않고 바로 다시 겁니다.",
            "연결되기 전에는 Control API·Chat·폰이 보내는 글을 **거절합니다**(409 `remote_disconnected`). 그 글이 이 Mac 의 셸에 들어가는 일이 없게 하려는 것입니다. tmux 세션에서 직접 누르는 키는 막지 않습니다. 다른 맥의 CLI Manager 에서 도는 세션이면 다시 연결될 때까지 키가 가지 않고, 터미널에 그렇게 나옵니다.",
            "호스트 자체가 재시작돼 세션을 잃었으면 새로 시작했다는 알림이 뜹니다.",
            "별칭이 틀렸거나 키가 거절되면 끝없이 기다리지 않고 **빨강** «Cannot reach …» 로 보입니다.",
          ],
        },
        { kind: "p", text: "앱을 다시 켜면 원격 세션은 화면 기록과 함께 다시 붙고, 아무것도 다시 입력하지 않습니다." },
      ],
    },
    {
      id: "limits",
      title: "한계",
      blocks: [
        { kind: "p", text: "화면에서 읽는 것은 로컬과 똑같이 됩니다. 세션이 쓰는 파일은 이 Mac 이 아니라 호스트의 것입니다." },
        {
          kind: "bullets",
          items: [
            "**Chat** 은 호스트의 Claude Code·Codex·Antigravity·OpenCode 를 읽고 보냅니다. Claude Code 말고는 호스트에 Python 3.6 이상이 필요합니다.",
            "호스트의 에이전트 세션은 대화가 생기면 템플릿의 **Open in** 에서 고른 화면으로 열립니다. 템플릿에 없으면 **Settings › Chat** 의 **Open new sessions in** 을 따릅니다. 그 뒤에 직접 고른 화면은 그대로 유지됩니다.",
            "Mac 에서 원격 Chat 에 첨부한 파일은 호스트로 복사되고, 파일 링크는 호스트에서 가져온 사본을 엽니다. 폰에서는 원격 세션에 파일을 첨부할 수 없습니다.",
            "**Reply in thread**·`@` 파일·Finder 나 에디터로 경로 열기는 꺼져 있습니다. 호스트가 아니라 이 Mac 에서 동작하게 되기 때문입니다.",
            "파일 링크는 **1.67** 부터 폰에서도 열립니다. 호스트에 Python 3 이 필요합니다. 보기 전용 폰에서는 글로만 보입니다.",
            "`/` 메뉴는 이 Mac 이 아니라 **호스트의** 스킬·명령을 보여 줍니다(ssh 로 읽어 10분 보관). Codex 에서는 `$` 로 스킬을 부릅니다(**1.68** 부터). Codex 와 OpenCode 는 프로젝트 폴더의 스킬도 보여 줍니다. Claude Code 의 프로젝트 스킬과 플러그인은 아직 읽지 않습니다.",
                        "tmux 세션에서는 tmux 가 스크롤 대신 다시 그리는 출력은 앱의 스크롤백에 마지막 화면으로만 남습니다. 전체 기록은 호스트의 tmux 에 있습니다.",
            "폰 페이지는 원격 세션을 목록과 화면으로 보여 주지만 만들거나 호스트를 고칠 수는 없습니다.",
            "폰의 세션 목록 위에서 **More (⋯) › Starred**를 누르면 별표를 단 메시지와 메모를 읽을 수 있습니다. 목록에 보이는 원격 세션의 메시지도 포함됩니다. 별표와 메모는 Mac에서만 바꿀 수 있습니다.",
          ],
        },
      ],
    },
    {
      id: "api",
      title: "Control API",
      blocks: [
        { kind: "p", text: "[AI Control API](href:/docs/ai-control-api#hosts) 가 켜져 있으면 에이전트가 호스트 목록을 읽고, Check 를 돌리고, 호스트에서 세션을 열고, 항목을 더하거나 고치거나 지울 수 있습니다. 이미 서로 연결할 수 있는 맥을 그룹에 추가하거나 멤버를 뺄 수도 있습니다. 맥을 빼면 양쪽의 호스트 항목이 지워집니다. [Your Macs](href:/docs/your-macs#remove)에서 확인하세요." },
        { kind: "code", code: API_EXAMPLE, caption: "REST (MCP: list_hosts, check_host, add_host, update_host, remove_host, host / remote_cwd 를 준 open_session)" },
        {
          kind: "bullets",
          items: [
            "`host` 는 id, 이름(대소문자 무시), target 순으로 찾습니다. 켜진 항목이면 그 목적지·기본 폴더·Claude 계정을 씁니다.",
            "**꺼진** 항목은 `409 host_disabled` 로 거절합니다. 그 항목의 원래 목적지를 그대로 줘도 같습니다.",
            "어느 항목에도 없는 값은 지금처럼 평범한 ssh 목적지로 열립니다. 기존 스크립트가 그대로 돕니다. 목록은 앱이 권하는 것이지 허용 목록이 아닙니다.",
            "`remoteCwd` 는 폴더를 덮어씁니다. 잘못된 target 은 `400 bad_remote`, `check` 에 모르는 호스트면 `404 unknown_host` 입니다.",
            "세션의 `remote` 에 호스트·폴더·고른 계정(이름만)이 나옵니다. 토큰 값은 API 로 오가지 않습니다.",
            "추가는 Settings 와 같은 검사를 거칩니다(`-` 로 시작하는 target·셸 문자 거절, 포트 1–65535). API 가 더한 호스트는 Settings 에 **Added by API** 로, 목록에 `\"addedBy\": \"api\"` 로 보입니다. 항목을 지워도 거기 열려 있는 세션은 계속 돕니다.",
            "내 그룹의 맥인 항목을 에이전트가 끄거나 다른 곳을 가리키게 하거나 지우려 하면 `409 in_group` 입니다.",
            "호스트에서 CLI Manager 가 돌고 그 API 가 켜져 있으면 `/v1/hosts/<host>/api/…`(MCP `host_api`)로 내 API 를 거쳐 그 맥의 API 를 부릅니다.",
          ],
        },
      ],
    },
    {
      id: "trouble",
      title: "문제 해결",
      blocks: [
        {
          kind: "table",
          data: {
            head: ["보이는 것", "이유와 할 일"],
            rows: [
              ["Check: Mac 호스트의 Claude 가 «Not logged in»", "ssh 에서는 키체인이 잠겨 있습니다. setup token 을 만들고 **One account** 를 고르세요 — Claude 계정 절."],
              ["«Not an ssh target this app accepts»", "네 가지 target 꼴 중 하나를 쓰세요. 공백·셸 문자·앞의 `-` 는 일부러 거절합니다. 특수 옵션은 `~/.ssh/config` 에 두세요."],
              ["Check 에서 연결 실패, 또는 표시가 빨강", "터미널에서 `ssh <target>` 을 돌려 보세요. 비밀번호·호스트 키 질문은 거기서 한 번 답해야 하고 앱은 답할 수 없습니다. 그 뒤 다시 Check."],
              ["`409 host_disabled`", "Settings › Remote hosts 에서 그 호스트가 꺼져 있습니다. 켜거나 사람에게 켜 달라고 하세요."],
              ["계정 없이 시작하고 첫 줄이 그렇게 알림", "호스트에 토큰 파일 `token-<name>` 이 없거나 agent-swap 이 답하지 않았습니다. 고친 뒤 새 세션을 여세요. 열린 세션은 시작할 때 값을 유지합니다."],
              ["에이전트·폰이 보내는 글이 거절됨(`remote_disconnected`)", "세션이 연결돼 있지 않습니다. 다시 붙기를 기다리거나 Retry now 를 누르세요."],
              ["마우스 휠이나 Ctrl-B 뒤 에이전트가 키를 못 받음", "tmux 3.8 의 기본값(마우스 켬)이 copy-mode 를 열었습니다. **1.45** 에서 고쳤으니 앱을 업데이트하세요. 이제 세션의 옵션을 명시해서 둡니다."],
              ["«The session was not running … any more»", "호스트가 재시작돼 세션을 잃어서 새로 시작했습니다."],
              ["연결이 끊기면 세션도 끝남", "서버에 tmux 가 없습니다. 설치한 뒤 새 세션을 여세요."],
            ],
          },
        },
      ],
    },
  ],
}

export const CONTENT: Record<Lang, Content> = { en, ko }
