// 「How a team of agents runs」 본문 — 영어 · 한국어 두 벌. 화면 코드(view.tsx · diagrams.tsx)는 글을 갖지 않는다.
// 글 안의 `코드` 는 코드 모양으로, [글](api:<절 id>) 은 AI Control API 문서의 그 절 링크로 그린다(view.tsx 의 Rich).
// 개인 정보(이름 · 고객사 · 경로 · 세션 id · 배치 이름)는 넣지 않는다. 팀장 가이드는 2026-12-01 본부에 들어갔다(컨텐츠 팀장 한 명 · #초안).
import type { DocsNavGroup } from "../ai-control-api/docs-sidebar"

export type Lang = "en" | "ko"
export const LANGS: Lang[] = ["en", "ko"]

/** 그림의 한 점(상자 · 화살표) — 누르면 그림 아래에 이 설명이 열린다 */
export type Point = { id: string; label: string; body: string[] }
export type Table = { head: string[]; rows: string[][] }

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
    close: string
    memoNote: string
    feedback: string
    feedbackPlaceholder: string
    save: string
    cancel: string
    remove: string
    feedbackList: (n: number) => string
    dragHint: string
  }
  title: string
  nav: DocsNavGroup[]
  overview: { title: string; intro: string; parts: string[]; paras: string[] }
  roles: { title: string; table: Table }
  folder: { title: string; para: string; tree: string }
  batches: { title: string; para: string; tree: string }
  leadStart: { title: string; bullets: string[] }
  guides: { title: string; para: string; table: Table; bullets: string[] }
  where: { title: string; table: Table }
  round: { title: string; para: string; table: Table; after: string }
  rules: { title: string; bullets: string[] }
  build: { title: string; bullets: string[] }
  who: {
    title: string
    caption: string
    you: string
    request: string
    decisions: string
    chief: [string, string]
    leads: [string, string][]
    work: string
    footer: string
    // 첫 그림 아래 범례 — 선 종류마다 뜻(stack-diagram 처럼 선 모양으로 가른다)
    legend: ["main" | "back" | "dash", string][]
    points: Point[]
  }
  start: {
    title: string
    caption: string
    launcher: string
    firstPrompt: string
    filesLabel: string
    rows: [string, string][]
    reads: string
    session: [string, string]
    points: Point[]
  }
  loop: {
    title: string
    caption: string
    collect: [string, string, string]
    approve: [string, string, string]
    use: [string, string, string]
    fix: [string, string, string]
    next: string
    sharedTitle: string
    sharedLine: string
    points: Point[]
  }
}

const EN_TREE = `chief/                 any name — this is an example
├── README.md          read order for a new chief session
├── GUIDE.md           when to read what, and what to run
├── NOW.md             generated snapshot of what is running (not committed)
├── MEMORY.md          decisions and lessons — one dated line each
├── me/                how I work and what I prefer (only lines I confirmed)
├── roles/
│   ├── chief.md       rules only the chief follows
│   └── team-lead.md   rules every lead follows — limits, permissions, reports
├── projects/
│   ├── README.md      address table: project → local path → repo → read first
│   └── <project>.md   my intent: goals, decisions, feedback, where requests come from
├── flows/
│   ├── README.md      card template and how to add a card
│   ├── <flow>.md      shared flow cards — used by more than one role
│   └── 팀장/           one guide per lead ("팀장" = team lead)
├── decisions/         YYYY-MM.md — what I decided, with the source
├── feedback/          feedback patterns by topic
├── work/              YYYY-MM.md — what got done
├── log/               the chief's daily journal
├── retro/             YYYY-Www.md — weekly retrospective across batches
└── bin/               small Node scripts that draft lines for the chief to confirm`

const KO_TREE = `chief/                 이름은 임의 — 예시입니다
├── README.md          새 총괄 세션이 읽는 순서
├── GUIDE.md           언제 무엇을 읽고 무엇을 돌리나
├── NOW.md             지금 도는 일 — 스크립트가 만든다(커밋 안 함)
├── MEMORY.md          본부가 정한 것 · 배운 것 — 한 줄에 하나, 날짜와 함께
├── me/                내가 일하는 방식 · 취향(내가 확인한 줄만)
├── roles/
│   ├── chief.md       총괄만 지키는 규칙
│   └── team-lead.md   모든 팀장이 지키는 규칙 — 한도 · 권한 · 보고
├── projects/
│   ├── README.md      주소 표: 프로젝트 → 로컬 경로 → 저장소 → 먼저 읽을 것
│   └── <프로젝트>.md   내 의도: 목표 · 결정 · 피드백 · 요청이 들어오는 곳
├── flows/
│   ├── README.md      카드 틀 · 카드 더하는 법
│   ├── <흐름>.md       공용 흐름 카드 — 여러 역할이 같이 쓰는 흐름
│   └── 팀장/           팀장마다 가이드 한 장
├── decisions/         YYYY-MM.md — 내가 정한 것과 출처
├── feedback/          주제별 피드백 패턴
├── work/              YYYY-MM.md — 한 일
├── log/               총괄 일지
├── retro/             YYYY-Www.md — 배치를 가로지른 주간 회고
└── bin/               초안 줄을 쓰는 작은 Node 스크립트(총괄이 확인한다)`

const EN_BATCH = `batches/<task>-MMDD/
├── notes.md      first line is the status line the chief collects
├── briefs/       instructions sent to leads and work sessions
└── reports/      one report card per work session`

const KO_BATCH = `batches/<작업>-MMDD/
├── notes.md      첫 줄이 상태 줄 — 총괄이 이 줄만 모아 본다
├── briefs/       팀장 · 작업 세션에 보낸 지시문
└── reports/      작업 세션마다 보고 카드 한 장`

export const CONTENT: Record<Lang, Content> = {
  en: {
    ui: {
      back: "← Docs",
      hint: "Tap a box or an arrow — its explanation opens below.",
      memo: "Memo",
      memoPlaceholder: "Your note — kept in this browser only",
      copy: "Copy",
      copied: "Copied",
      copyAll: (n) => `Copy memos (${n})`,
      noMemos: "No memos yet",
      close: "Close",
      memoNote: "Memos stay in this browser. Copy them to paste into a chat with your agent.",
      feedback: "Feedback",
      feedbackPlaceholder: "What should change here?",
      save: "Save",
      cancel: "Cancel",
      remove: "Delete",
      feedbackList: (n) => `Feedback on selected text (${n})`,
      dragHint: "Drag over any text to leave feedback on it.",
    },
    title: "How a team of agents runs",
    nav: [
      { label: "The setup", items: [
        { id: "overview", label: "What this is" },
        { id: "roles", label: "Who does what" },
        { id: "folder", label: "The HQ folder" },
        { id: "batches", label: "Batch folders" },
      ] },
      { label: "Leads", items: [
        { id: "lead-start", label: "How a lead starts" },
        { id: "lead-guides", label: "Lead guides" },
        { id: "where", label: "Where each note lives" },
      ] },
      { label: "Keeping it tidy", items: [
        { id: "round", label: "Housekeeping round" },
        { id: "rules", label: "Rules that keep it safe" },
        { id: "build", label: "Build your own" },
      ] },
    ],
    overview: {
      title: "What this is",
      intro: "Parts in the app:",
      parts: [
        "[Sessions](api:states) — an agent opens a terminal, types into it and reads the screen",
        "[Roles](api:states) — a session can be marked as the lead, a worker, a talk or a watcher",
        "[Related sessions](api:related) — the sidebar, the Map and Work show which session works under which",
        "[Inbox](api:inbox) — what only a human can do (a sign-in, a look, a question) waits here",
        "[Checklists](api:checklists) — a plan lives here instead of in a reply that scrolls away",
        "[Text hooks](api:hooks) (Preview) — your text is added when a Claude Code conversation starts and after it is compacted",
      ],
      paras: [
        "How you arrange agents on top of them is up to you. Below is one arrangement that runs every day, with the personal details left out.",
        "Two ideas carry it. Everything an agent should remember lives in files, so a new or compacted session can read its way back in. And nothing leaves the machine — no message, merge or post — until the person says yes.",
      ],
    },
    roles: {
      title: "Who does what",
      table: {
        head: ["Role", "Does", "Does not"],
        rows: [
          ["You", "Ask for things, answer decisions in one place", "Watch every terminal"],
          ["Chief", "Reads the HQ folder, splits a request into batches, opens leads, collects report cards and decisions", "Send anything outside without your yes"],
          ["Lead", "Owns one domain: splits work, opens work sessions, judges their report cards, asks the chief", "Ask you directly, unless the brief says so — questions go through the chief"],
          ["Work session", "Does one piece of work and writes a report card", "Open other sessions beyond its limit"],
        ],
      },
    },
    folder: {
      title: "The HQ folder",
      para: "The chief's home. It outlives every session: a new chief starts by reading `README.md` in the order it gives. Each kind of note has exactly one place, and the scripts in `bin/` only draft lines (marked as drafts) for the chief to confirm.",
      tree: EN_TREE,
    },
    batches: {
      title: "Batch folders",
      para: "Each piece of work gets its own folder outside HQ. The first line of `notes.md` is always the current status, so the chief can list every running batch by reading one line each.",
      tree: EN_BATCH,
    },
    leadStart: {
      title: "How a lead starts",
      bullets: [
        "A launcher script opens the lead session. Its first prompt lists file paths only; the lead opens and reads each file itself, so the prompt stays short and the files stay the single source.",
        "Order matters: the role card (rules every lead follows), the batch's common rules, the project page (what the person wants), the brief for this batch, then the lead's own guide if it has one.",
        "A lead that has been running for days was not opened by the launcher. When its guide is added or changes, the chief sends it one line with the path, after the person confirms.",
      ],
    },
    guides: {
      title: "Lead guides",
      para: "Leads keep doing the same things — a content lead takes a piece from agreement to production to review to a scheduled post. Writing that down once, per lead, means a new session does not rediscover it.",
      table: {
        head: ["", "Shared flow card", "Lead guide"],
        rows: [
          ["Lives in", "`flows/<flow>.md`", "`flows/팀장/<lead>.md`"],
          ["Holds", "A flow more than one role runs", "Flows only this lead runs, its judgment rules, pitfalls"],
          ["Fields", "When · what the person says · steps · who · end result · pitfalls · source", "Same fields per flow, plus links to the shared cards"],
          ["Fixed by", "Whoever runs it adds a pitfall line", "The lead adds a pitfall line; new flows go through the chief"],
        ],
      },
      bullets: [
        "Guides are drafted from records only — which skills the lead called, which batches it took, what its report cards say. The lead is never interviewed, and message bodies are not copied.",
        "If a flow title shows up in two guides, the next round flags it and the flow moves to a shared card. One flow never lives in two places.",
        "A guide is named after the lead, not the project — one lead often covers several projects.",
      ],
    },
    where: {
      title: "Where each note lives",
      table: {
        head: ["Note", "Holds", "Per"],
        rows: [
          ["`roles/team-lead.md`", "Rules for every lead: permissions, limits, report format", "all leads"],
          ["`projects/<project>.md`", "The person's intent: goals, decisions, feedback — what and why", "project"],
          ["`flows/<flow>.md`", "A flow several roles share", "flow"],
          ["`flows/팀장/<lead>.md`", "How this lead works in its domain — how", "lead"],
          ["Repo CLAUDE.md · skills", "How to work in that repo · the steps of a procedure", "linked, never copied"],
        ],
      },
    },
    round: {
      title: "Housekeeping round",
      para: "The chief runs one round that looks at everything and acts on nothing until you approve — by hand today, and meant to sit in its morning routine. It ends in a single page with the decisions to make.",
      table: {
        head: ["Step", "Looks at", "Ends with"],
        rows: [
          ["① Repos", "Local git repos vs. the address table", "Proposals: add a project page, mark for archive"],
          ["② Resources", "Swap, disk, idle sessions (read-only)", "Numbers and candidates"],
          ["③ To-dos", "New requests in Slack, chat and mail (read-only)", "One draft per lead — not sent"],
          ["⑤ Lead review", "Each lead's records", "A retro and a guide draft per lead"],
          ["④ One page", "All of the above", "The decisions, by id — runs last so lead drafts are on it"],
        ],
      },
      after: "You answer with ids (approve this, skip that). Approvals are written down, so a skipped item comes back next round with a count instead of disappearing.",
    },
    rules: {
      title: "Rules that keep it safe",
      bullets: [
        "Messages to people, merges to main, deploys and posts wait for the person's yes.",
        "Reading is free; writing to HQ goes through the chief, and drafts are marked as drafts until confirmed.",
        "Agents never type CAPTCHA answers — they stop and hand the browser to the person (the inbox).",
        "Commits name their paths; nobody stages everything in a shared checkout.",
      ],
    },
    build: {
      title: "Build your own",
      bullets: [
        "Check that the [AI Control API](api:enable) is on (the default since v1.52.0) and install the [climanager-session skill](api:skill).",
        "The scripts named here are personal and not shipped — write your own. Start with one folder, one role card and one project page; add leads when one session cannot hold the work.",
        "Use [session folders](api:session-folders) to keep a lead's work sessions together, and [Autocron](api:autocron) only after a flow has been run by hand and found good.",
      ],
    },
    who: {
      title: "You talk to one chief session; the chief hands work to lead sessions, and leads open work sessions",
      caption: "Work goes down, report cards come back up. Only you make decisions; the chief collects them in one place.",
      you: "You",
      request: "a request",
      decisions: "decisions",
      chief: ["Chief session", "reads the HQ folder · splits work"],
      leads: [["Lead", "content"], ["Lead", "product"], ["Lead", "…per domain"]],
      work: "Work sessions",
      footer: "each one writes a report card when it is done",
      legend: [["main", "work goes down"], ["back", "decisions come back"]],
      points: [
        { id: "you-chief", label: "You ↔ Chief", body: [
          "You talk to one session only: the chief. Ask in plain words; the chief turns the request into a batch folder with a brief.",
          "Anything that needs you — a merge, a message to a person, a deploy — comes back as a decision with an id, a recommendation and what happens if you say no. You answer with ids.",
        ] },
        { id: "chief", label: "Chief session", body: [
          "On start it reads the HQ folder in a fixed order (README → role card → me → memory → address table → NOW), so a fresh or compacted chief catches up from files, not from memory.",
          "It splits work, opens leads, collects report cards and keeps the records: decisions, the work log, project pages.",
        ] },
        { id: "chief-lead", label: "Chief → Lead", body: [
          "The chief opens a lead with the launcher — a first prompt that lists file paths (next diagram). The prompt names the batch folder and the brief.",
          "Back up: the lead finishes with a report card and its verdict. A question for you goes to the chief with a recommendation; the chief adds its opinion before it reaches you.",
        ] },
        { id: "lead", label: "Lead", body: [
          "One lead per domain — content, a product, and so on. Small work (a few reports in one repo) it does itself; bigger or mixed work goes to work sessions.",
          "It answers its workers from the brief and the role card's permission table, and passes up only what it cannot decide.",
        ] },
        { id: "lead-work", label: "Lead → Work sessions", body: [
          "Work sessions appear under their lead in the sidebar Tree, on the Map and in Work, where Teams shows one card per team. Once a lead opens a fifth, they are grouped into one session folder.",
          "Two work sessions at once per lead, six work sessions per batch — and the launcher stops at nine sessions counting the leads. A work session reports to its lead, not to you.",
        ] },
        { id: "report", label: "Report cards ↑", body: [
          "A finished work session writes one card in the batch's `reports/` folder: a status line, what needs a decision, what stopped, and process notes.",
          "CLI Manager can also type one line into the lead when a work session finishes: Settings › Agents › Tell the session above when one finishes (Preview, off by default).",
          "The lead adds its verdict. A weekly script reads every card and surfaces what repeats across batches.",
        ] },
      ],
    },
    start: {
      title: "The launcher's first prompt lists four file paths, plus a fifth when the lead has a guide; the lead session opens and reads each file",
      caption: "The prompt carries paths, not contents. Step ⑤ (dashed) is added only when that lead has a guide.",
      launcher: "Launcher",
      filesLabel: "Files the lead reads",
      firstPrompt: "first prompt — paths only",
      rows: [
        ["① role card", "roles/team-lead.md"],
        ["② common rules", "<batch>/briefs/COMMON.md"],
        ["③ project page", "projects/<project>.md"],
        ["④ this brief", "<batch>/briefs/<brief>.md"],
        ["⑤ lead guide", "flows/팀장/<lead>.md"],
      ],
      reads: "opens and reads each file",
      session: ["Lead session", "rereads its guide after compaction"],
      points: [
        { id: "launcher", label: "Launcher", body: [
          "A small script (`bin/team-lead.mjs`) opens the lead in a CLI Manager terminal with the Lead role, so it shows up under Leads in the sidebar with the number of sessions below it.",
          "It checks that every file exists first, and refuses to open more sessions than the batch cap.",
        ] },
        { id: "role-card", label: "① Role card", body: [
          "`roles/team-lead.md` — what every lead does, what it may do alone (worktrees, PRs, merges after a review), what needs the chief, and what only you decide.",
        ] },
        { id: "common", label: "② Common rules", body: [
          "`briefs/COMMON.md` in the batch folder — rules for everyone in this run: where reports go, how sessions are named, limits.",
        ] },
        { id: "project", label: "③ Project page", body: [
          "`projects/<project>.md` — your intent: goals, past decisions, feedback, and where requests come from. With no page, the repo's CLAUDE.md stands in.",
        ] },
        { id: "brief", label: "④ This brief", body: [
          "What to do in this batch and what done looks like. Long instructions are always a file, never a long chat message.",
        ] },
        { id: "guide", label: "⑤ Lead guide", body: [
          "`flows/팀장/<lead>.md` — this lead's own flows. Added to the prompt only when a guide exists; the launcher takes `--guide <lead>`.",
        ] },
        { id: "lead-session", label: "Lead session", body: [
          "Reads the files in that order and starts. After its context is compacted it rereads the guide — compaction keeps a summary, not the file. In Claude Code, a [text hook](api:hooks) (Preview) for the Lead role can remind it.",
        ] },
      ],
    },
    loop: {
      title: "A lead guide goes round: collected from records, approved by you, used by the lead, fixed when something goes wrong",
      caption: "If the same flow shows up in a second lead's guide, it moves to a shared card and both guides keep a link.",
      collect: ["① Collect", "housekeeping round", "counts the records"],
      approve: ["② Approve", "you say yes;", "the chief moves it"],
      use: ["③ Use", "the lead reads it", "before a flow starts"],
      fix: ["④ Fix", "a new mistake becomes", "one pitfall line"],
      next: "next round",
      sharedTitle: "Same flow in two guides?",
      sharedLine: "→ one shared card · both guides keep a link",
      points: [
        { id: "collect", label: "① Collect", body: [
          "The housekeeping round reads each lead's records — skills it called, sessions it opened, batches it took, report cards — and drafts a guide.",
          "Counts only: message bodies are not copied, and the lead is not asked.",
        ] },
        { id: "approve", label: "② Approve", body: [
          "The draft shows up as one decision (`L-<lead>`) on the round's page. When you approve, the chief copies it into HQ and tells the lead where it is.",
        ] },
        { id: "use", label: "③ Use", body: [
          "The lead reads its guide at start, after compaction and before a flow begins — then the shared cards on the lead list.",
        ] },
        { id: "fix", label: "④ Fix", body: [
          "A new mistake becomes one dated line in that flow's pitfalls. Adding or removing a flow goes through the chief at the next round.",
        ] },
        { id: "shared", label: "Same flow in two guides", body: [
          "The round compares flow titles across guides and shared cards. A match is flagged; the flow becomes one shared card and both guides keep a link — one flow never lives in two places.",
        ] },
      ],
    },
  },

  ko: {
    ui: {
      back: "← 문서",
      hint: "상자나 화살표를 누르면 아래에 설명이 열립니다.",
      memo: "메모",
      memoPlaceholder: "메모 — 이 브라우저에만 저장됩니다",
      copy: "복사",
      copied: "복사됨",
      copyAll: (n) => `메모 복사 (${n})`,
      noMemos: "아직 메모가 없습니다",
      close: "닫기",
      memoNote: "메모는 이 브라우저에만 남습니다. 복사해서 에이전트와의 대화에 붙여 넣으세요.",
      feedback: "피드백",
      feedbackPlaceholder: "여기서 무엇을 바꾸면 좋을까요?",
      save: "저장",
      cancel: "취소",
      remove: "지우기",
      feedbackList: (n) => `드래그한 글에 남긴 피드백 (${n})`,
      dragHint: "글을 드래그하면 그 부분에 피드백을 남길 수 있습니다.",
    },
    title: "에이전트 팀은 이렇게 돈다",
    nav: [
      { label: "설정", items: [
        { id: "overview", label: "이게 무엇인가" },
        { id: "roles", label: "누가 무엇을" },
        { id: "folder", label: "본부 폴더" },
        { id: "batches", label: "배치 폴더" },
      ] },
      { label: "팀장", items: [
        { id: "lead-start", label: "팀장이 열릴 때" },
        { id: "lead-guides", label: "팀장 가이드" },
        { id: "where", label: "무엇을 어디에" },
      ] },
      { label: "정리 · 안전", items: [
        { id: "round", label: "주기 관리 한 바퀴" },
        { id: "rules", label: "안전 규칙" },
        { id: "build", label: "직접 만들기" },
      ] },
    ],
    overview: {
      title: "이게 무엇인가",
      intro: "앱에 있는 부품:",
      parts: [
        "[세션](api:states) — 에이전트가 터미널을 열고, 입력하고, 화면을 읽는다",
        "[역할](api:states) — 세션에 팀장·작업·대화·지켜보기 표시를 붙인다",
        "[관련 세션](api:related) — 어느 세션이 어느 세션 아래에서 일하는지 사이드바 · Map · Work 에 보인다",
        "[인박스](api:inbox) — 사람만 할 수 있는 일(로그인 · 확인 · 질문)이 여기서 기다린다",
        "[체크리스트](api:checklists) — 계획을 흘러가는 답 대신 여기에 둔다",
        "[글 훅](api:hooks)(미리보기) — Claude Code 대화가 시작할 때와 압축된 뒤에 정해 둔 글을 넣는다",
      ],
      paras: [
        "그 위에 에이전트를 어떻게 배치할지는 쓰는 사람 몫입니다. 아래는 매일 도는 배치 하나를 개인 정보만 빼고 옮긴 것입니다.",
        "두 가지 생각이 받칩니다. 에이전트가 기억해야 할 것은 모두 파일에 둡니다 — 새 세션이나 압축된 세션이 파일을 읽고 따라잡습니다. 그리고 사람이 「예」 하기 전에는 아무것도 밖으로 나가지 않습니다 — 메시지도, 머지도, 게시도.",
      ],
    },
    roles: {
      title: "누가 무엇을",
      table: {
        head: ["역할", "하는 일", "안 하는 일"],
        rows: [
          ["사람", "부탁하고, 정할 것에 한곳에서 답한다", "터미널을 하나하나 지켜보기"],
          ["총괄", "본부 폴더를 읽고, 부탁을 배치로 나누고, 팀장을 열고, 보고 카드와 정할 것을 모은다", "사람의 「예」 없이 밖으로 보내기"],
          ["팀장", "영역 하나를 맡는다: 일을 나누고, 작업 세션을 열고, 보고 카드를 판정하고, 총괄에게 묻는다", "사람에게 바로 묻기(지시문이 정하지 않았으면) — 질문은 총괄을 거친다"],
          ["작업 세션", "일 하나를 하고 보고 카드를 쓴다", "한도를 넘어 다른 세션 열기"],
        ],
      },
    },
    folder: {
      title: "본부 폴더",
      para: "총괄의 집입니다. 어떤 세션보다 오래 남습니다 — 새 총괄은 `README.md` 가 정한 순서대로 읽으며 시작합니다. 같은 종류의 기록은 딱 한 곳에 두고, `bin/` 의 스크립트는 초안 줄(초안 표시)만 쓰며 총괄이 확인합니다.",
      tree: KO_TREE,
    },
    batches: {
      title: "배치 폴더",
      para: "일마다 본부 밖에 폴더를 하나 둡니다. `notes.md` 첫 줄은 언제나 지금 상태라서, 총괄은 한 줄씩만 읽어 도는 배치를 모두 봅니다.",
      tree: KO_BATCH,
    },
    leadStart: {
      title: "팀장이 열릴 때",
      bullets: [
        "런처 스크립트가 팀장 세션을 엽니다. 첫 프롬프트에는 파일 경로만 들어가고, 팀장이 파일을 하나씩 열어 읽습니다 — 프롬프트는 짧게, 원본은 파일 하나로 남습니다.",
        "순서가 있습니다: 역할 카드(모든 팀장의 규칙) → 배치 공용 규칙 → 프로젝트 장(사람이 원하는 것) → 이번 지시문 → 그 팀장의 가이드(있으면).",
        "며칠째 도는 팀장은 런처로 연 게 아니라서 이 길이 닿지 않습니다. 가이드가 새로 생기거나 바뀌면 사람이 확인한 뒤 총괄이 경로 한 줄을 보냅니다.",
      ],
    },
    guides: {
      title: "팀장 가이드",
      para: "팀장은 같은 일을 되풀이합니다 — 콘텐츠 팀장은 작품 하나를 합의 → 제작 → 검토 → 게시 예약까지 끌고 갑니다. 팀장마다 한 번 적어 두면 새 세션이 그걸 다시 알아내지 않아도 됩니다.",
      table: {
        head: ["", "공용 흐름 카드", "팀장 가이드"],
        rows: [
          ["위치", "`flows/<흐름>.md`", "`flows/팀장/<팀장>.md`"],
          ["담는 것", "여러 역할이 같이 쓰는 흐름", "이 팀장만 쓰는 흐름 · 판단 기준 · 주의점"],
          ["칸", "언제 · 사람이 하는 말 · 순서 · 누가 · 끝 산출물 · 주의점 · 출처", "흐름마다 같은 칸 + 공용 카드 링크"],
          ["고치는 사람", "돌린 쪽이 주의점 한 줄", "팀장이 주의점 한 줄 · 흐름 추가는 총괄을 거친다"],
        ],
      },
      bullets: [
        "가이드는 기록에서만 뽑습니다 — 팀장이 부른 스킬, 맡은 배치, 보고 카드. 팀장에게 묻지 않고, 메시지 본문은 옮기지 않습니다.",
        "같은 흐름 제목이 두 가이드에 나오면 다음 회차가 잡아내고, 그 흐름은 공용 카드로 올라갑니다. 한 흐름이 두 곳에 살지 않습니다.",
        "가이드 이름은 프로젝트가 아니라 팀장 이름입니다 — 한 팀장이 프로젝트 여럿을 맡는 일이 많습니다.",
      ],
    },
    where: {
      title: "무엇을 어디에",
      table: {
        head: ["기록", "담는 것", "단위"],
        rows: [
          ["`roles/team-lead.md`", "모든 팀장의 규칙: 권한 · 한도 · 보고 형식", "팀장 전체"],
          ["`projects/<프로젝트>.md`", "사람의 의도: 목표 · 결정 · 피드백 — 무엇 · 왜", "프로젝트"],
          ["`flows/<흐름>.md`", "여러 역할이 같이 쓰는 흐름", "흐름"],
          ["`flows/팀장/<팀장>.md`", "이 팀장이 자기 영역에서 일하는 법 — 어떻게", "팀장"],
          ["저장소 CLAUDE.md · 스킬", "그 저장소에서 일하는 법 · 절차의 순서", "링크만, 복사 안 함"],
        ],
      },
    },
    round: {
      title: "주기 관리 한 바퀴",
      para: "총괄이 한 바퀴를 돕니다 — 모든 것을 보지만 사람이 승인하기 전에는 아무것도 하지 않습니다. 지금은 손으로 돌리고, 총괄의 아침 순서에 넣을 예정입니다. 끝은 정할 것을 모은 한 장입니다.",
      table: {
        head: ["칸", "보는 것", "끝에 나오는 것"],
        rows: [
          ["① 저장소", "로컬 git 저장소 vs 주소 표", "제안: 프로젝트 장 만들기 · 보관 후보 표시"],
          ["② 리소스", "스왑 · 디스크 · 쉬는 세션(읽기만)", "숫자와 후보"],
          ["③ 할 일", "슬랙 · 채팅 · 메일의 새 요청(읽기만)", "팀장마다 초안 한 장 — 보내지 않음"],
          ["⑤ 팀장 회고", "팀장마다 기록", "팀장마다 회고 · 가이드 초안"],
          ["④ 한 장", "위의 모든 것", "정할 것을 id 로 — 팀장 초안이 실리도록 맨 끝에 돈다"],
        ],
      },
      after: "사람은 id 로 답합니다(이건 승인, 저건 보류). 승인은 기록되므로, 보류한 것은 사라지지 않고 다음 회차에 「넘어옴 n회째」로 돌아옵니다.",
    },
    rules: {
      title: "안전 규칙",
      bullets: [
        "사람에게 보내는 글, main 머지, 배포, 게시는 사람의 「예」를 기다립니다.",
        "읽기는 자유, 본부 쓰기는 총괄을 거치고, 확인 전까지는 초안 표시가 붙습니다.",
        "에이전트는 CAPTCHA 를 풀지 않습니다 — 멈추고 브라우저를 사람에게 넘깁니다(인박스).",
        "커밋은 경로를 지정합니다. 함께 쓰는 체크아웃에서 전부 담지 않습니다.",
      ],
    },
    build: {
      title: "직접 만들기",
      bullets: [
        "[AI Control API](api:enable) 가 켜져 있는지 확인하고(v1.52.0 부터 기본으로 켜짐) [climanager-session 스킬](api:skill) 을 설치합니다.",
        "여기 나온 스크립트는 개인용이라 배포되지 않습니다 — 직접 만듭니다. 폴더 하나, 역할 카드 하나, 프로젝트 장 하나로 시작하고, 세션 하나로 일이 안 담기면 그때 팀장을 더합니다.",
        "[세션 폴더](api:session-folders) 로 팀장의 작업 세션을 묶고, [Autocron](api:autocron) 은 흐름을 손으로 돌려 보고 「됐다」 한 뒤에만 겁니다.",
      ],
    },
    who: {
      title: "사람은 총괄 하나와 이야기하고, 총괄은 팀장에게 일을 넘기고, 팀장은 작업 세션을 연다",
      caption: "일은 내려가고 보고 카드는 올라옵니다. 정하는 건 사람뿐이고, 총괄이 그것을 한곳에 모읍니다.",
      you: "사람",
      request: "요청",
      decisions: "결정",
      chief: ["총괄 세션", "본부 폴더를 읽고 일을 나눈다"],
      leads: [["팀장", "콘텐츠"], ["팀장", "제품"], ["팀장", "…영역마다 하나"]],
      work: "작업 세션",
      footer: "끝나면 각자 보고 카드를 쓴다",
      legend: [["main", "일이 내려가는 길"], ["back", "결정이 올라오는 길"]],
      points: [
        { id: "you-chief", label: "사람 ↔ 총괄", body: [
          "사람은 세션 하나, 총괄과만 이야기합니다. 평소 말로 부탁하면 총괄이 배치 폴더와 지시문으로 바꿉니다.",
          "머지 · 사람에게 보내는 글 · 배포처럼 사람이 정해야 하는 것은 id · 추천 · 안 하면 생기는 일을 붙인 「정할 것」으로 돌아옵니다. 사람은 id 로 답합니다.",
        ] },
        { id: "chief", label: "총괄 세션", body: [
          "시작하면 본부 폴더를 정해진 순서로 읽습니다(README → 역할 카드 → 나 → 본부 기억 → 주소 표 → NOW). 새 총괄도, 압축된 총괄도 기억이 아니라 파일로 따라잡습니다.",
          "일을 나누고, 팀장을 열고, 보고 카드를 모으고, 기록(결정 · 한 일 · 프로젝트 장)을 남깁니다.",
        ] },
        { id: "chief-lead", label: "총괄 → 팀장", body: [
          "총괄은 런처로 팀장을 엽니다 — 첫 프롬프트에 파일 경로를 나열합니다(다음 그림). 프롬프트에 배치 폴더와 지시문이 적혀 있습니다.",
          "올라오는 길: 팀장은 보고 카드와 팀장 판정으로 끝냅니다. 사람에게 갈 질문은 추천을 붙여 총괄에게 가고, 총괄이 의견을 붙인 뒤 사람에게 닿습니다.",
        ] },
        { id: "lead", label: "팀장", body: [
          "영역마다 팀장 하나 — 콘텐츠, 제품 하나 같은 식입니다. 작은 일(한 저장소의 제보 몇 건)은 직접 하고, 크거나 갈래가 다른 일은 작업 세션에 맡깁니다.",
          "작업 세션의 질문은 지시문과 역할 카드의 권한 표로 먼저 답하고, 스스로 못 정하는 것만 올립니다.",
        ] },
        { id: "lead-work", label: "팀장 → 작업 세션", body: [
          "작업 세션은 사이드바 Tree · Map · Work 에서 팀장 아래에 보입니다. Work 의 Teams 는 팀마다 카드 하나로 보여 줍니다. 다섯 번째부터는 세션 폴더 하나로 묶입니다.",
          "팀장마다 동시에 작업 세션 2개, 배치 전체 작업 세션 6개까지 — 팀장까지 세면 런처가 9개에서 멈춥니다. 작업 세션은 사람이 아니라 자기 팀장에게 보고합니다.",
        ] },
        { id: "report", label: "보고 카드 ↑", body: [
          "끝난 작업 세션은 배치의 `reports/` 폴더에 카드 한 장을 씁니다: 상태 줄 · 정할 것 · 멈춘 일 · 프로세스 메모.",
          "작업 세션이 끝나면 CLI Manager 가 팀장에게 한 줄을 넣게 할 수도 있습니다: Settings › Agents › Tell the session above when one finishes(미리보기, 기본 꺼짐).",
          "팀장이 판정을 붙입니다. 주간 스크립트가 모든 카드를 읽고 배치를 가로질러 되풀이되는 것을 찾아냅니다.",
        ] },
      ],
    },
    start: {
      title: "런처의 첫 프롬프트는 파일 경로 네 개(가이드가 있으면 다섯 개)를 나열하고, 팀장 세션이 그 파일을 하나씩 열어 읽는다",
      caption: "프롬프트에는 내용이 아니라 경로가 들어갑니다. ⑤(점선)는 그 팀장에게 가이드가 있을 때만 붙습니다.",
      launcher: "런처",
      filesLabel: "팀장이 읽는 파일",
      firstPrompt: "첫 프롬프트 — 경로만",
      rows: [
        ["① 역할 카드", "roles/team-lead.md"],
        ["② 공용 규칙", "<batch>/briefs/COMMON.md"],
        ["③ 프로젝트 장", "projects/<project>.md"],
        ["④ 이번 지시문", "<batch>/briefs/<brief>.md"],
        ["⑤ 팀장 가이드", "flows/팀장/<lead>.md"],
      ],
      reads: "파일을 하나씩 열어 읽는다",
      session: ["팀장 세션", "압축 뒤 가이드를 다시 읽는다"],
      points: [
        { id: "launcher", label: "런처", body: [
          "작은 스크립트(`bin/team-lead.mjs`)가 CLI Manager 터미널에 팀장을 엽니다. Lead 역할이 붙어 사이드바의 Leads 에 아래 세션 수와 함께 보입니다.",
          "먼저 파일이 모두 있는지 보고, 배치 한도를 넘으면 열지 않습니다.",
        ] },
        { id: "role-card", label: "① 역할 카드", body: [
          "`roles/team-lead.md` — 모든 팀장이 하는 일, 혼자 해도 되는 것(워크트리 · PR · 리뷰 뒤 머지), 총괄 확인이 필요한 것, 사람만 정하는 것.",
        ] },
        { id: "common", label: "② 공용 규칙", body: [
          "배치 폴더의 `briefs/COMMON.md` — 이번 배치의 모두가 지킬 규칙: 보고 위치, 세션 이름 짓는 법, 한도.",
        ] },
        { id: "project", label: "③ 프로젝트 장", body: [
          "`projects/<프로젝트>.md` — 사람의 의도: 목표 · 지난 결정 · 피드백 · 요청이 들어오는 곳. 장이 없으면 저장소 CLAUDE.md 로 갈음합니다.",
        ] },
        { id: "brief", label: "④ 이번 지시문", body: [
          "이번 배치에서 할 일과 「끝」의 모양. 긴 지시는 언제나 파일로 보내고, 긴 채팅 메시지로 보내지 않습니다.",
        ] },
        { id: "guide", label: "⑤ 팀장 가이드", body: [
          "`flows/팀장/<팀장>.md` — 그 팀장만의 흐름. 가이드가 있을 때만 프롬프트에 붙고, 런처는 `--guide <팀장>` 으로 받습니다.",
        ] },
        { id: "lead-session", label: "팀장 세션", body: [
          "그 순서로 파일을 읽고 시작합니다. 문맥이 압축되면 가이드를 다시 읽습니다 — 압축은 요약을 남길 뿐 파일을 남기지 않습니다. Claude Code 라면 Lead 역할에 건 [글 훅](api:hooks)(미리보기)이 다시 읽으라고 알려 줄 수 있습니다.",
        ] },
      ],
    },
    loop: {
      title: "팀장 가이드 한 바퀴: 기록에서 쌓고, 사람이 승인하고, 팀장이 쓰고, 틀리면 고친다",
      caption: "같은 흐름이 두 번째 팀장 가이드에도 나오면 공용 카드로 올리고, 두 가이드에는 링크만 남깁니다.",
      collect: ["① 쌓기", "주기 관리가", "기록을 센다"],
      approve: ["② 승인", "사람이 승인하면", "총괄이 옮긴다"],
      use: ["③ 쓰기", "흐름을 시작할 때", "팀장이 읽는다"],
      fix: ["④ 고치기", "새로 틀린 것은", "주의점 한 줄로"],
      next: "다음 회차",
      sharedTitle: "같은 흐름이 두 가이드에?",
      sharedLine: "→ 공용 카드 한 장 · 가이드엔 링크만",
      points: [
        { id: "collect", label: "① 쌓기", body: [
          "주기 관리 한 바퀴가 팀장마다 기록 — 부른 스킬, 연 세션, 맡은 배치, 보고 카드 — 을 읽고 가이드 초안을 만듭니다.",
          "횟수만 셉니다. 메시지 본문은 옮기지 않고, 팀장에게 묻지 않습니다.",
        ] },
        { id: "approve", label: "② 승인", body: [
          "초안은 그 회차 한 장에 정할 것 하나(`L-<팀장>`)로 나옵니다. 승인하면 총괄이 본부로 옮기고 팀장에게 위치를 알립니다.",
        ] },
        { id: "use", label: "③ 쓰기", body: [
          "팀장은 시작할 때 · 압축 뒤 · 흐름을 시작하기 전에 가이드를 읽고, 그다음 팀장 목록의 공용 카드를 봅니다.",
        ] },
        { id: "fix", label: "④ 고치기", body: [
          "새로 틀린 것은 그 흐름의 주의점에 날짜와 함께 한 줄. 흐름을 더하거나 빼는 것은 다음 회차에 총괄을 거칩니다.",
        ] },
        { id: "shared", label: "같은 흐름이 두 가이드에", body: [
          "회차마다 가이드와 공용 카드의 흐름 제목을 견줍니다. 겹치면 표시되고, 그 흐름은 공용 카드 한 장이 되며 두 가이드엔 링크만 남습니다 — 한 흐름이 두 곳에 살지 않습니다.",
        ] },
      ],
    },
  },
}
