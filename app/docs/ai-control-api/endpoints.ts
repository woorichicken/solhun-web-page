// AI Control API 엔드포인트 표 — 기능 묶음별. 정본은 CLImanger docs/architecture/control-api.md 의 REST·Autocron·
// Agent conversations 표다. method·path 집합이 그 문서와 같은지는 scripts/check-control-api-endpoints.mjs 로 확인한다.

export type Endpoint = { method: "GET" | "POST" | "DELETE"; path: string; detail: string }
export type EndpointGroup = { id: string; title: string; endpoints: Endpoint[] }

export const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    id: "ref-basics",
    title: "Basics",
    endpoints: [
      { method: "GET", path: "/v1/health", detail: "{ ok, app, version }" },
      { method: "GET", path: "/v1/templates", detail: "Saved templates: { id, name, command, description }[]" },
    ],
  },
  {
    id: "ref-workspaces",
    title: "Workspaces",
    endpoints: [
      { method: "GET", path: "/v1/workspaces", detail: "?query= — with registeredBy (ai | user), session counts and sidebar folder" },
      { method: "DELETE", path: "/v1/workspaces/:id", detail: "Unregisters a workspace the API registered (files untouched)" },
    ],
  },
  {
    id: "ref-sessions",
    title: "Sessions",
    endpoints: [
      {
        method: "GET",
        path: "/v1/sessions",
        detail: "?scope=ai|all (default ai) &query= &role=lead|work|talk|watch (anything else: 400 bad_role) &tag=",
      },
      {
        method: "POST",
        path: "/v1/sessions",
        detail: "path or workspaceId; template or command; name, prompt, focus; folder, ephemeral, sessionFolder; role, tags",
      },
      { method: "GET", path: "/v1/sessions/:id", detail: "The session" },
      { method: "GET", path: "/v1/sessions/:id/output", detail: "?mode=screen|tail&lines=" },
      {
        method: "GET",
        path: "/v1/sessions/:id/turns",
        detail:
          "?limit= (default 20, max 200) → { session, agent, conversationId, total, truncated, working, turns[] } — the last turns of the agent's conversation, oldest first, read from its transcript. Not masked. 404 no_conversation",
      },
      {
        method: "POST",
        path: "/v1/sessions/:id/input",
        detail: "text, submit (default true), keys[], force → the session; submitted: false when the text is still in the agent's input box after Enter",
      },
      { method: "POST", path: "/v1/sessions/:id/wait", detail: "timeoutMs (≤ 600000), quietMs, lines → output + timedOut, waitedMs, sleptMs" },
      { method: "POST", path: "/v1/sessions/:id/focus", detail: "Shows it in the app; the window is never raised" },
      { method: "POST", path: "/v1/sessions/:id/rename", detail: "name (up to 80 characters)" },
      {
        method: "POST",
        path: "/v1/sessions/:id/labels",
        detail: "role (lead | work | talk | watch, or null to clear), tags[] (replaces the list, [] clears) — a label change: no AI mark, no relation",
      },
      { method: "POST", path: "/v1/sessions/:id/release", detail: "Hands the session to you and clears the AI mark" },
      { method: "DELETE", path: "/v1/sessions/:id", detail: "Kills the terminal — any session. ?handTo=<id> copies its Related pairs first" },
    ],
  },
  {
    id: "ref-loops-usage",
    title: "Loops and usage",
    endpoints: [
      {
        method: "GET",
        path: "/v1/loops",
        detail: "{ projects[] } — id, name, cwd, running, status, loopCount, lastLoopAt. The id is a cron's loopProjectId. Read only",
      },
      {
        method: "GET",
        path: "/v1/usage",
        detail: "{ claude, codex, updatedAt } — the app's own usage windows (Claude 5-hour and 7-day, Codex weekly) with reset times. No accounts, no emails",
      },
    ],
  },
  {
    id: "ref-folders",
    title: "Session folders and relations",
    endpoints: [
      { method: "GET", path: "/v1/session-folders", detail: "{ folders: [{ id, name, createdAt, sessions }] }" },
      { method: "POST", path: "/v1/session-folders", detail: "name — an existing name returns that folder (created: false)" },
      { method: "POST", path: "/v1/session-folders/:folder/rename", detail: "name" },
      { method: "DELETE", path: "/v1/session-folders/:folder", detail: "Sessions stay open; only membership goes" },
      { method: "POST", path: "/v1/sessions/:id/session-folder", detail: "folder: id or name, or null to take it out" },
      { method: "GET", path: "/v1/sessions/:id/relations", detail: "Related sessions with kind (opened | connected | manual) and direction" },
    ],
  },
  {
    id: "ref-conversations",
    title: "Conversations",
    endpoints: [
      { method: "GET", path: "/v1/sessions/:id/conversations", detail: "Claude Code and Codex conversations for the session's folder (up to 30)" },
      { method: "POST", path: "/v1/sessions/:id/conversation", detail: "agent, id, resume?, force? — connects one to the session" },
      { method: "POST", path: "/v1/sessions/:id/fork", detail: "scope (whole | excerpt), message, quote, turnIndex → 201 { session, scope, messageSent, note? }" },
    ],
  },
  {
    id: "ref-inbox",
    title: "Inbox",
    endpoints: [
      { method: "POST", path: "/v1/inbox", detail: "kind, text, url; sessionId or the X-Caller-Session header" },
      { method: "GET", path: "/v1/inbox", detail: "?unread=1 → { unreadCount, requests[] }, newest first" },
      { method: "POST", path: "/v1/inbox/:id/read", detail: "Marks one request read" },
    ],
  },
  {
    id: "ref-checklists",
    title: "Checklists",
    endpoints: [
      { method: "GET", path: "/v1/checklists", detail: "?status=open|done|all (default open) &project=" },
      { method: "POST", path: "/v1/checklists", detail: "title, items?, due?, project? — an open checklist of that title is reused" },
      { method: "GET", path: "/v1/checklists/:checklist", detail: "By id or title" },
      { method: "POST", path: "/v1/checklists/:checklist", detail: "title, due, project (null clears)" },
      { method: "DELETE", path: "/v1/checklists/:checklist", detail: "Removes the checklist" },
      { method: "POST", path: "/v1/checklists/:checklist/items", detail: "items (string or list) or text — known text is skipped" },
      { method: "POST", path: "/v1/checklists/:checklist/items/:item", detail: "done and/or text; item by number from 1 or id" },
      { method: "DELETE", path: "/v1/checklists/:checklist/items/:item", detail: "Removes the item" },
    ],
  },
  {
    id: "ref-queues",
    title: "Queues",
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
  {
    id: "ref-autocron",
    title: "Autocron",
    endpoints: [
      { method: "GET", path: "/v1/crons", detail: "{ crons, runs } — each job with nextRunAt, lastRun, problem" },
      {
        method: "POST",
        path: "/v1/crons",
        detail: "name, schedule, mode?, agent? | template?, cwd?, loopProjectId?, prompt, missed?, enabled?, runNow?",
      },
      { method: "GET", path: "/v1/crons/:cron", detail: "By id or name" },
      { method: "POST", path: "/v1/crons/:cron", detail: "Only the fields that change" },
      { method: "DELETE", path: "/v1/crons/:cron", detail: "Deletes the job and its runs" },
      { method: "GET", path: "/v1/crons/:cron/runs", detail: "Runs, newest first" },
      { method: "POST", path: "/v1/crons/:cron/run", detail: "Run now" },
      { method: "POST", path: "/v1/crons/:cron/pause", detail: "enabled → false" },
      { method: "POST", path: "/v1/crons/:cron/resume", detail: "enabled → true" },
    ],
  },
]
