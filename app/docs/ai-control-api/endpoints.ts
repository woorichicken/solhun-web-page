// The REST routes of the AI Control API, by feature. What it must match is the app's own code
// (CLImanger src/main/ControlApiServer.ts): scripts/check-control-api.mjs compares the two.
// `alsoPost`: the app answers POST on the same path too, for clients without PATCH.

export type Endpoint = {
  method: "GET" | "POST" | "PATCH" | "DELETE" | "ANY"
  path: string
  detail: string
  alsoPost?: boolean
}
export type EndpointGroup = { id: string; title: string; summary: string; endpoints: Endpoint[] }

export const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    id: "ref-basics",
    title: "Basics",
    summary: "Is the API up, and which templates are saved",
    endpoints: [
      { method: "GET", path: "/v1/health", detail: "{ ok, app, version, terminalHostLogin, features[] } — terminalHostLogin: ended when sessions still run under a login of this Mac that is over; ok or unknown otherwise" },
      { method: "GET", path: "/v1/templates", detail: "Saved templates: { id, name, command, description }[]" },
    ],
  },
  {
    id: "ref-workspaces",
    title: "Workspaces",
    summary: "The folders in the sidebar",
    endpoints: [
      { method: "GET", path: "/v1/workspaces", detail: "?query= — with registeredBy (ai | user), session counts and sidebar folder" },
      { method: "DELETE", path: "/v1/workspaces/:id", detail: "Unregisters a workspace the API registered (files untouched)" },
    ],
  },
  {
    id: "ref-sessions",
    title: "Sessions",
    summary: "Open, type, wait, read, label and close",
    endpoints: [
      {
        method: "GET",
        path: "/v1/sessions",
        detail: "?scope=ai|all (default ai) &query= &role=lead|work|talk|watch (anything else: 400 bad_role) &tag=",
      },
      {
        method: "POST",
        path: "/v1/sessions",
        detail:
          "path or workspaceId; template or command; name, prompt, deferNotices, refuseDraft, force, focus; folder, ephemeral, sessionFolder; role, tags; host, remoteCwd, sendCode (the project's committed files go to a new folder on the ssh host; not with remoteCwd) → { session, workspace, createdWorkspace, createdFolder, terminalStarted, promptSent, promptPending?, promptTyped?, promptRefused?, note? }",
      },
      { method: "GET", path: "/v1/sessions/:id", detail: "The session" },
      { method: "GET", path: "/v1/sessions/:id/output", detail: "?mode=screen|tail &lines= &controlledOnly=1 → { session, mode, cols, rows, lines[] }" },
      {
        method: "GET",
        path: "/v1/sessions/:id/turns",
        detail:
          "?limit= (default 20, max 200) &before=<turn number> &controlledOnly=1 → { session, agent, conversationId, total, truncated, working, turns[] } — oldest first, read from the agent's transcript. before reads the page that ends just before that turn (from 0) and adds start. Not masked. 404 no_conversation, or conversation_not_found before the first message",
      },
      {
        method: "POST",
        path: "/v1/sessions/:id/input",
        detail:
          "text, submit (default true), keys[], force, refuseDraft, requireAgent, controlledOnly → the session; submitted: false when the text is still in the agent's input box after Enter",
      },
      { method: "POST", path: "/v1/sessions/:id/wait", detail: "timeoutMs (≤ 600000), quietMs, lines → output + timedOut, waitedMs, sleptMs" },
      { method: "POST", path: "/v1/sessions/:id/focus", detail: "Shows it in the app; the window is never raised" },
      { method: "POST", path: "/v1/sessions/:id/rename", detail: "name (up to 80 characters)" },
      {
        method: "POST",
        path: "/v1/sessions/:id/labels",
        detail: "role (lead | work | talk | watch, or null to clear), tags[] (replaces the list, [] clears) — a label change: no AI mark, no relation",
      },
      { method: "POST", path: "/v1/sessions/:id/pin", detail: "pinned (true | false) — on this Mac only, also for a session that runs on another Mac" },
      { method: "POST", path: "/v1/sessions/:id/release", detail: "Hands the session to you and clears the AI mark" },
      {
        method: "POST",
        path: "/v1/sessions/:id/close-owned-work",
        detail: "Closes an idle work session the calling session opened itself (X-Caller-Session); anything else is refused (409 unsafe_close)",
      },
      {
        method: "DELETE",
        path: "/v1/sessions/:id",
        detail: "Ends the terminal — any session. ?refuseDraft=1 refuses over an unsent draft (409 input_busy); ?handTo=<id> copies its Related pairs first. A session another Mac opened only leaves this Mac's list (detached: true) and keeps running there",
      },
    ],
  },
  {
    id: "ref-folders",
    title: "Session folders and relations",
    summary: "Group sessions, and say which one works under which",
    endpoints: [
      { method: "GET", path: "/v1/session-folders", detail: "{ folders: [{ id, name, createdAt, sessions }] }" },
      { method: "POST", path: "/v1/session-folders", detail: "name — an existing name returns that folder (created: false)" },
      { method: "POST", path: "/v1/session-folders/:folder/rename", detail: "name" },
      { method: "DELETE", path: "/v1/session-folders/:folder", detail: "Sessions stay open; only membership goes" },
      { method: "POST", path: "/v1/sessions/:id/session-folder", detail: "folder: id or name, or null to take it out" },
      { method: "GET", path: "/v1/sessions/:id/relations", detail: "Related sessions with kind (opened | manual) and direction (outgoing | incoming)" },
      { method: "POST", path: "/v1/sessions/:id/relations", detail: "child — puts that session under this one. 409 would_loop, 409 removed_by_user" },
      {
        method: "DELETE",
        path: "/v1/sessions/:id/relations/:other",
        detail: "Takes apart a pair the API made. 409 added_by_user, 409 reply_thread",
      },
    ],
  },
  {
    id: "ref-conversations",
    title: "Conversations",
    summary: "Connect or fork an agent's conversation",
    endpoints: [
      { method: "GET", path: "/v1/sessions/:id/conversations", detail: "Claude Code and Codex conversations for the session's folder (up to 30)" },
      { method: "POST", path: "/v1/sessions/:id/conversation", detail: "agent?, id?, resume?, force? — connects one to the session; without id, the one its agent is on. 409 agent_running, not_started_here, no_running_agent, running_unknown" },
      { method: "POST", path: "/v1/sessions/:id/fork", detail: "scope (whole | excerpt), message, quote, turnIndex → 201 { session, scope, messageSent, messagePending?, note? }" },
    ],
  },
  {
    id: "ref-inbox",
    title: "Inbox",
    summary: "Ask the person for something",
    endpoints: [
      { method: "POST", path: "/v1/inbox", detail: "kind, text, url; sessionId or the X-Caller-Session header" },
      { method: "GET", path: "/v1/inbox", detail: "?unread=1 → { unreadCount, requests[] }, newest first" },
      { method: "POST", path: "/v1/inbox/:id/read", detail: "Marks one request read" },
    ],
  },
  {
    id: "ref-notices",
    title: "Notices",
    summary: "Tell many sessions one thing for a while",
    endpoints: [
      { method: "GET", path: "/v1/notices", detail: "Every notice with each target session's state. ?mine=1 or ?session=<id>: only the ones in effect for that session" },
      { method: "POST", path: "/v1/notices", detail: "text, to ({ all } or sessions, folders, tags, roles), one of until | days | untilReleased, requestReply? (default false), macs? → 201 { notice }" },
      { method: "GET", path: "/v1/notices/:notice", detail: "{ notice }" },
      { method: "PATCH", path: "/v1/notices/:notice", detail: "Any of text, to, requestReply, until | days | untilReleased. 409 released", alsoPost: true },
      { method: "POST", path: "/v1/notices/:notice/release", detail: "Ends it. sessions?, text? — only the sessions you name get a release line" },
      { method: "DELETE", path: "/v1/notices/:notice", detail: "Deletes the notice and its record; lines already typed stay" },
    ],
  },
  {
    id: "ref-hooks",
    title: "Text hooks",
    summary: "Add text when Claude Code starts a session or compacts a conversation, on this Mac or on the Macs in your group",
    endpoints: [
      { method: "GET", path: "/v1/hooks", detail: "{ hooks[], removed[], receiving, group?, recovery?, problem? }. Each hook has id, ownerId, macs, muted, change, added and canUndo; a shared one has rev. Mac ids are in group.macs[]." },
      {
        method: "POST",
        path: "/v1/hooks",
        detail: "name, text, for, when?, enabled?, macs? → 201 { hook, problem? }. Use { all: true } or lists of bots, tags, roles or sessionIds in for. macs: \"local\" (default), \"group\" or a list of Mac ids; only local hooks take sessionIds. Up to 50 hooks.",
      },
      {
        method: "PATCH",
        path: "/v1/hooks/:hook",
        detail: "Send only changed fields. Supplying for replaces all targets. A shared hook needs ?ownerId=&rev= from the list; 409 changed_since when it changed. Returns { hook, problem? }. 404 unknown_hook.",
        alsoPost: true,
      },
      { method: "DELETE", path: "/v1/hooks/:hook", detail: "Remove by id, on every Mac it was shared with → { hook, problem? }. A shared hook needs ?ownerId=&rev=. The last 20 removals are kept for up to 7 days." },
      { method: "POST", path: "/v1/hooks/:hook/undo", detail: "Undo the last change by id → { hook, problem? }. This can restore a removed hook or remove a new one. A shared hook needs ?ownerId=&rev=." },
      { method: "POST", path: "/v1/hooks/:hook/mute", detail: "muted (true | false) — pauses a shared hook on this Mac only, even while the Mac that owns it is off" },
      { method: "POST", path: "/v1/hooks/receive", detail: "receiving (true | false) — false removes the hooks other Macs shared with this one → { receiving, problem? }" },
      {
        method: "POST",
        path: "/v1/hooks/recover",
        detail:
          "token from recovery.token → { recovered: true, problem? }. Replaces this Mac's shared hooks on the other Macs with its current list; what is missing here is removed there. Read the list first. 409 changed_since",
      },
    ],
  },
  {
    id: "ref-checklists",
    title: "Checklists",
    summary: "Plans, assigned items, questions and answers",
    endpoints: [
      { method: "GET", path: "/v1/checklists", detail: "?status=open|done|all (default open) &project= &tag=" },
      { method: "POST", path: "/v1/checklists", detail: "title, items?, due? (YYYY-MM-DD), project?, tags?, starred? — an open checklist of that title is reused" },
      { method: "GET", path: "/v1/checklists/:checklist", detail: "By id or title → { checklist, rev, headRev, itemRevs }" },
      { method: "POST", path: "/v1/checklists/:checklist", detail: "title, tags (replaces the list, [] clears), starred, due, project (null clears)" },
      { method: "DELETE", path: "/v1/checklists/:checklist", detail: "Removes the checklist" },
      { method: "POST", path: "/v1/checklists/:checklist/items", detail: "items (one or a list, each a string or { text, assignee?, doneMeans?, due? }) or text — known text is skipped. due: YYYY-MM-DD or YYYY-MM-DD HH:MM, local time" },
      {
        method: "POST",
        path: "/v1/checklists/:checklist/items/:item",
        detail: "done, text, assignee, status, doneMeans, wait, due (null clears), ask { text, replies } → { checklist, itemRev } — item by number from 1 or id",
      },
      {
        method: "POST",
        path: "/v1/checklists/:checklist/items/:item/answer",
        detail: "text, askId?, itemId? → { checklist, wake } — the item goes back to working and its assignee is told. 409 not_needs_you",
      },
      {
        method: "POST",
        path: "/v1/checklists/:checklist/items/:item/read",
        detail: "read? (default true), askId?, itemId? → { checklist } — marks the question as looked at, or unread again; it still waits for an answer and nobody is told. 409 not_needs_you",
      },
      { method: "DELETE", path: "/v1/checklists/:checklist/items/:item", detail: "Removes the item" },
      { method: "GET", path: "/v1/checklist-items", detail: "?assignee=bot:<name>|session:<id> &status= &open=1 — items across every checklist" },
    ],
  },
  {
    id: "ref-bots",
    title: "Bots and webhooks",
    summary: "Agents with a home folder, and what may wake them",
    endpoints: [
      { method: "GET", path: "/v1/bots", detail: "{ bots[] } — name, home, its open session, its open checklist items" },
      {
        method: "GET",
        path: "/v1/bot-copies",
        detail: "{ copies[] } lists each bot’s name, owner.id, owner.name, asOf and goesAt (expiry). Times are in milliseconds. Each file (soul or memory) is null or has cut and changedAt.",
      },
      {
        method: "GET",
        path: "/v1/bot-copies/:mac/:name",
        detail: "Returns one copy with masked text for each file (up to 32,000 characters per file). Use the owner’s id or unique name. IDs take precedence. 404 bot_copy_not_found or 409 ambiguous_mac.",
      },
      { method: "POST", path: "/v1/bots", detail: "name, soul?, command? — makes the home folder" },
      { method: "GET", path: "/v1/bots/:name", detail: "One bot with its files, each with a revision" },
      { method: "POST", path: "/v1/bots/:name/open", detail: "Opens its session and types nothing → status live | resumed | opened" },
      { method: "POST", path: "/v1/bots/:name/wake", detail: "prompt → status typed | opened | resumed, and the session id" },
      { method: "POST", path: "/v1/bots/:name/command", detail: "command, revision — the program a wake starts" },
      { method: "POST", path: "/v1/bots/:name/files/:file", detail: "Writes memory or soul, with the revision you read" },
      { method: "POST", path: "/v1/bots/:name/profile", detail: "displayName, picture (data URL) or picturePath — PNG, or GIF up to 512 px, 2 MB and 300 frames. null removes it" },
      { method: "GET", path: "/v1/bots/:name/picture", detail: "The picture the bot has" },
      { method: "GET", path: "/v1/bots/:name/memory", detail: "MEMORY.md and its tidy-up state" },
      { method: "POST", path: "/v1/bots/:name/memory/tidy", detail: "draft; ?dry=1 only checks it" },
      { method: "POST", path: "/v1/bots/:name/memory/undo", detail: "Takes the last tidy-up back" },
      { method: "POST", path: "/v1/sessions/:id/bot", detail: "bot: null — clears a session's bot mark. A bot name is refused" },
      { method: "GET", path: "/v1/bots/:name/webhooks", detail: "The webhooks that wake this bot" },
      { method: "GET", path: "/v1/webhooks", detail: "The local webhook server and its webhooks — never a secret" },
      { method: "POST", path: "/v1/webhooks", detail: "action: configure (enabled, port) | create (name, bot, auth) | rotate (id) | delete (id)" },
    ],
  },
  {
    id: "ref-autocron",
    title: "Autocron",
    summary: "Jobs on a schedule — REST only",
    endpoints: [
      { method: "GET", path: "/v1/crons", detail: "{ crons, runs } — each job with nextRunAt, lastRun, problem" },
      {
        method: "POST",
        path: "/v1/crons",
        detail: "name, schedule, mode?, agent? | template?, cwd?, loopProjectId?, bot?, ownerBot?, task?, prompt, missed?, enabled?, runNow?",
      },
      { method: "GET", path: "/v1/crons/:cron", detail: "By id or name" },
      { method: "POST", path: "/v1/crons/:cron", detail: "Only the fields that change" },
      { method: "DELETE", path: "/v1/crons/:cron", detail: "Deletes the job and its runs" },
      { method: "GET", path: "/v1/crons/:cron/runs", detail: "Runs, newest first" },
      { method: "POST", path: "/v1/crons/:cron/run", detail: "Run now. wait: false → 202 { started: true }. expect → 409 cron_changed when the job is not as you read it" },
      { method: "POST", path: "/v1/crons/:cron/pause", detail: "enabled → false" },
      { method: "POST", path: "/v1/crons/:cron/resume", detail: "enabled → true" },
    ],
  },
  {
    id: "ref-loops-usage",
    title: "Loops, usage and resources",
    summary: "What keeps running, and what it costs this Mac",
    endpoints: [
      {
        method: "GET",
        path: "/v1/loops",
        detail: "{ projects[] } — id, name, cwd, running, status, loopCount, lastLoopAt, problem. The id is a cron's loopProjectId",
      },
      { method: "POST", path: "/v1/loops", detail: "project (id, name or path), prompt? → 201 { loop }. 409 loop_running" },
      { method: "GET", path: "/v1/loops/:loop", detail: "By id or name" },
      { method: "POST", path: "/v1/loops/:loop/start", detail: "prompt? — goes on with its conversation. 409 loop_running, loop_starting, loop_not_started" },
      { method: "POST", path: "/v1/loops/:loop/restart", detail: "prompt? — ends what runs in it first. 409 loop_not_ending, loop_starting, loop_not_started" },
      { method: "DELETE", path: "/v1/loops/:loop", detail: "Off the Loop tab, its terminal ended. The folder and the conversation stay" },
      {
        method: "GET",
        path: "/v1/usage",
        detail: "{ claude, codex, updatedAt } — the app's own usage windows (Claude 5-hour and 7-day, Codex weekly) with reset times. No accounts, no emails",
      },
      { method: "GET", path: "/v1/resources", detail: "This Mac now: CPU, memory, disk and a status (ok | memory-short | disk-low)" },
      { method: "GET", path: "/v1/resources/history", detail: "?range=1h|6h|24h|7d &points= — evenly spaced points and what happened" },
      { method: "GET", path: "/v1/resources/at", detail: "?time= &limit= — which sessions and programs used the Mac at that moment" },
    ],
  },
  {
    id: "ref-browser",
    title: "Browser tab",
    summary: "Drive the in-app browser",
    endpoints: [
      { method: "GET", path: "/v1/browser/tabs", detail: "Tabs with url, title, tags, who opened each and who is using it" },
      { method: "POST", path: "/v1/browser/tabs", detail: "url (http or https), tags?, name?, activate? — you hold the new tab" },
      { method: "GET", path: "/v1/browser/tabs/:tab/snapshot", detail: "url, title, visible text and interactive elements with refs (@e1 …)" },
      { method: "POST", path: "/v1/browser/tabs/:tab/click", detail: "ref. 409 stale_ref after a new snapshot or a navigation" },
      { method: "POST", path: "/v1/browser/tabs/:tab/fill", detail: "ref, text" },
      { method: "POST", path: "/v1/browser/tabs/:tab/press", detail: "key" },
      { method: "POST", path: "/v1/browser/tabs/:tab/navigate", detail: "url" },
      { method: "GET", path: "/v1/browser/tabs/:tab/screenshot", detail: "Saves a PNG on this Mac → its path and size" },
      { method: "POST", path: "/v1/browser/tabs/:tab/cdp", detail: "A Chrome DevTools Protocol endpoint for this one tab" },
      { method: "POST", path: "/v1/browser/tabs/:tab/name", detail: "name (empty: back to the page title)" },
      { method: "POST", path: "/v1/browser/tabs/:tab/tags", detail: "tags[]" },
      { method: "DELETE", path: "/v1/browser/tabs/:tab/claim", detail: "Lets go of a tab you hold" },
      { method: "DELETE", path: "/v1/browser/tabs/:tab", detail: "Closes it" },
    ],
  },
  {
    id: "ref-plugins",
    title: "Plugins",
    summary: "Install, restart, read logs and feedback",
    endpoints: [
      { method: "GET", path: "/v1/plugins", detail: "{ enabled, plugins[] } — id, version, source, state, reason, feedback counts" },
      {
        method: "POST",
        path: "/v1/plugins/install",
        detail: "folder (absolute path) or repo → 202 awaiting_approval: opens the install dialog, and you press Install",
      },
      { method: "POST", path: "/v1/plugins/:id/restart", detail: "Stops and starts it; a folder plugin picks up its edits. 409 plugin_refused" },
      { method: "POST", path: "/v1/plugins/:id/enable", detail: "Its own switch on" },
      { method: "POST", path: "/v1/plugins/:id/disable", detail: "Its own switch off" },
      { method: "GET", path: "/v1/plugins/:id/log", detail: "?lines= (1–200) — recent log lines, secrets masked" },
      { method: "GET", path: "/v1/plugins/:id/feedback", detail: "?open=1 — what you left on its panel, newest first" },
      { method: "POST", path: "/v1/plugins/:id/feedback/:fid/working", detail: "Marks one as being worked on" },
      { method: "POST", path: "/v1/plugins/:id/feedback/:fid/done", detail: "note — what was changed" },
    ],
  },
  {
    id: "ref-hosts",
    title: "Remote hosts and other Macs",
    summary: "Remote sessions, API calls and Mac group membership",
    endpoints: [
      { method: "GET", path: "/v1/hosts", detail: "Settings → Remote hosts: name, target, default folder, on or off, Claude account name" },
      { method: "POST", path: "/v1/hosts", detail: "name, target, defaultCwd?, enabled?, claudeAccount?, runsCliManager?, agent? → 201 { host }" },
      { method: "POST", path: "/v1/hosts/:host", detail: "Only the fields that change. 409 in_group" },
      { method: "DELETE", path: "/v1/hosts/:host", detail: "Sessions open there keep running. 409 in_group" },
      { method: "POST", path: "/v1/hosts/:host/check", detail: "One ssh connection: does it connect, tmux, Claude Code, Codex and CLI Manager there" },
      {
        method: "ANY",
        path: "/v1/hosts/:host/api/<path>",
        detail: "Passes the call to CLI Manager on that Mac and returns its answer. 409 host_disabled, 409 remote_api_off, 504 remote_timeout",
      },
      { method: "GET", path: "/v1/group", detail: "{ mac, group, reaches, members, candidates, leaving }. group is null until you form a group." },
      {
        method: "POST",
        path: "/v1/group/macs",
        detail: "{ macs: [id or name] } → 201 { added, already, leftOut, group }. Use candidates that can already connect to each other. 409 needs_logins, needs_update, not_cli_manager, not_heard_yet or group_refused. 404 unknown_mac.",
      },
      {
        method: "GET",
        path: "/v1/group/macs/:mac/removal",
        detail: "Preview by member id or name → { plan }. Read plan.effects and plan.entries before removing a Mac. Nothing changes.",
      },
      {
        method: "DELETE",
        path: "/v1/group/macs/:mac",
        detail: "No body or query. Returns { removed: true, plan }. Deletes Remote hosts entries on both sides and closes connections that use app-created logins. 409 this_mac.",
      },
      { method: "GET", path: "/v1/sessions-from-other-macs", detail: "{ enabled }" },
      { method: "POST", path: "/v1/sessions-from-other-macs", detail: "enabled — may your other Macs run sessions here" },
    ],
  },
  {
    id: "ref-settings",
    title: "Settings",
    summary: "Settings, which messages Chat shows, quick replies, shortcuts and the Claude account",
    endpoints: [
      { method: "GET", path: "/v1/settings", detail: "{ settings, keys, elsewhere } — every value, and whether the API may change it" },
      {
        method: "PATCH",
        path: "/v1/settings",
        detail: "{ <key>: value } — all or nothing, null goes back to the default. 403 setting_locked, 400 unknown_setting, bad_setting or other_route",
        alsoPost: true,
      },
      { method: "GET", path: "/v1/chat-visibility", detail: "How Chat shows each kind of message: { messageVisibility } with notice, autocron, finished, other, hook and taskResult" },
      { method: "GET", path: "/v1/chat-visibility/:kind", detail: "{ kind, action }" },
      { method: "PATCH", path: "/v1/chat-visibility/:kind", detail: "action: show | dim | hide — on this Mac and its phones. The agent still gets every message" },
      { method: "POST", path: "/v1/chat-visibility/preview", detail: "text, kind? → { action, rule?, kind? } — tries a message; nothing is sent or saved" },
      { method: "GET", path: "/v1/hide-rules", detail: "{ rules } in order, each with id, name, text, match, action, enabled, index and rev. The longest matching text wins, over the kind" },
      { method: "GET", path: "/v1/hide-rules/:id", detail: "{ rule }. 404 hide_rule_not_found" },
      {
        method: "POST",
        path: "/v1/hide-rules",
        detail:
          "name, text, id?, match? (startsWith | contains), action? (hide | dim), enabled?, index? → { rule, rules, created }. The same rule again is kept once. Up to 100",
      },
      { method: "PATCH", path: "/v1/hide-rules/:id", detail: "?rev= from the list, and only what changes; index moves it. 409 hide_rule_changed when it changed" },
      { method: "DELETE", path: "/v1/hide-rules/:id", detail: "?rev= from the list → { rules }. 409 hide_rule_changed" },
      { method: "GET", path: "/v1/quick-replies", detail: "The one-tap replies over an empty Chat box, in order" },
      { method: "POST", path: "/v1/quick-replies", detail: "text, color?, index? — at most 8" },
      { method: "PATCH", path: "/v1/quick-replies/:reply", detail: "text?, color?, index? — by id or text", alsoPost: true },
      { method: "DELETE", path: "/v1/quick-replies/:reply", detail: "Removes it; the others stay" },
      { method: "GET", path: "/v1/quick-reply-source", detail: "Whose list this Mac uses, and the Macs you can pick → { from, macs, list, problem }" },
      { method: "PATCH", path: "/v1/quick-reply-source", detail: "from: a Mac's id or name, or null for this Mac's own list. 404 mac_not_in_group, 409 ambiguous_mac" },
      { method: "GET", path: "/v1/keyboard-shortcuts", detail: "Every action with its keys, its default and whether it was changed" },
      { method: "GET", path: "/v1/keyboard-shortcuts/:action", detail: "One action" },
      { method: "PATCH", path: "/v1/keyboard-shortcuts/:action", detail: "modifiers, code. 409 shortcut_in_use", alsoPost: true },
      { method: "DELETE", path: "/v1/keyboard-shortcuts/:action", detail: "Back to its default keys" },
      { method: "GET", path: "/v1/claude-account", detail: "The Claude account new sessions on this Mac start with — a name, never a token" },
      { method: "POST", path: "/v1/claude-account", detail: "mode: none | fixed, name" },
    ],
  },
  {
    id: "ref-queues",
    title: "Queues",
    summary: "The Queues panel, when you set one up",
    endpoints: [
      {
        method: "GET",
        path: "/v1/queues",
        detail:
          "{ report, actionsEnabled, durationMs } — what the Status command in Settings → General prints. 404 not_configured without one; 502 status_command_failed",
      },
      {
        method: "POST",
        path: "/v1/queues/:source/:item/:action",
        detail:
          "Runs the Action command for one row's action → { ok, source, item, action, output, durationMs }. 404 actions_off, 409 action_not_offered, 502 action_failed",
      },
    ],
  },
]
