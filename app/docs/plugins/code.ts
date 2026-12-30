// 「Writing a plugin」 예제 코드 — 영어 · 한국어 화면이 같이 쓴다(코드는 번역하지 않는다).
// 정본: CLI Manager 저장소의 docs/architecture/plugins.md 와 tests/fixtures/plugins/hello-todos.
// 예제 플러그인은 hello-todos 를 따르되 시험용 메서드(slow · crash · fail)는 뺐다.

export const MANIFEST_FULL = `{
  "id": "todoist-todos",
  "name": "Todoist",
  "version": "0.1.0",
  "description": "Today's tasks in the @ menu and a panel.",
  "requires": { "climanager": ">=1.40.0" },
  "server": "dist/server.js",
  "panel": { "title": "Todos", "entry": "panel/index.html" },
  "mentions": { "title": "Todos" },
  "network": ["api.todoist.com"],
  "feedback": true
}`

export const PROTOCOL_LINES = `→ stdin   {"id":1,"method":"todos.list","params":{"project":"inbox"}}
← stdout  {"id":1,"result":[{"id":"t1","label":"Write the release notes"}]}
← stdout  {"id":2,"error":{"message":"no method nope"}}`

export const PANEL_CALL = `const todos = await window.climanager.call('todos.list', { project: 'inbox' })`

export const MENTION_ROWS = `[
  { "id": "t1", "label": "Write the release notes", "detail": "due today", "text": "[todo t1] Write the release notes" }
]`

export const USAGE_MANIFEST = `{
  "id": "team-usage",
  "name": "Team usage",
  "version": "0.1.0",
  "requires": { "climanager": ">=1.65.0" },
  "server": "server.js",
  "usage": { "title": "Team usage" }
}`

export const USAGE_ANSWER = `{
  "readAt": "2026-12-30T01:00:00Z",
  "services": [{
    "name": "Claude Code",
    "agent": "claude",
    "rows": [{
      "label": "team",
      "active": true,
      "windows": [{ "label": "7d", "usedPercent": 62, "resetsAt": "2027-01-02T03:00:00Z" }]
    }]
  }]
}`

export const MINI_TREE = `hello-todos/
├── climanager-plugin.json
├── server.js
└── panel/
    ├── index.html
    └── panel.js`

export const MINI_MANIFEST = `{
  "id": "hello-todos",
  "name": "Hello Todos",
  "version": "0.1.0",
  "description": "Three todos in the @ menu and a panel that lists them.",
  "requires": { "climanager": ">=1.40.0" },
  "server": "server.js",
  "panel": { "title": "Todos", "entry": "panel/index.html" },
  "mentions": { "title": "Todos" },
  "network": []
}`

export const MINI_SERVER = `// One JSON object per line on stdin, one answer per line on stdout.
const readline = require('readline')

const todos = [
  { id: 't1', label: 'Write the release notes', detail: 'due today' },
  { id: 't2', label: 'Review the plugin PR', detail: 'tomorrow' },
  { id: 't3', label: 'Call the dentist', detail: null }
]

const methods = {
  'mentions.search': ({ query }) =>
    todos
      .filter((todo) => todo.label.toLowerCase().includes(String(query || '').toLowerCase()))
      .map((todo) => ({ id: todo.id, label: todo.label, detail: todo.detail, text: \`[todo \${todo.id}] \${todo.label}\` })),
  'todos.list': () => todos
}

console.error('hello-todos server started') // stderr is the plugin's log

readline.createInterface({ input: process.stdin }).on('line', async (line) => {
  let request
  try {
    request = JSON.parse(line)
  } catch {
    return
  }
  const method = methods[request.method]
  try {
    if (!method) throw new Error(\`no method \${request.method}\`)
    const result = await method(request.params || {})
    process.stdout.write(\`\${JSON.stringify({ id: request.id, result })}\\n\`)
  } catch (error) {
    process.stdout.write(\`\${JSON.stringify({ id: request.id, error: { message: error.message } })}\\n\`)
  }
})`

export const MINI_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Todos</title>
</head>
<body>
<h1>Todos</h1>
<ul id="list"></ul>
<script src="panel.js"></script>
</body>
</html>`

export const MINI_PANEL_JS = `// The bridge is already on the page. It calls this plugin's server only.
const list = document.getElementById('list')
window.climanager.call('todos.list').then((todos) => {
  for (const todo of todos) {
    const item = document.createElement('li')
    item.textContent = todo.label
    list.appendChild(item)
  }
})`
