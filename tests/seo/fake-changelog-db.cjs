// Answers the site's database reads in tests with fixtures/changelogs.json. Loaded into `next start` with --require
// (playwright.config.ts), so the pages run their real queries and no database is contacted. A test adds a release while the
// server runs by writing ADDED_RELEASES_FILE.
const fs = require('node:fs')
const saved = require('./fixtures/changelogs.json')

const readRows = () => {
  const added = process.env.ADDED_RELEASES_FILE
  return added && fs.existsSync(added) ? [...JSON.parse(fs.readFileSync(added, 'utf8')), ...saved] : saved
}

const DB_HOST = 'changelog.test'
const TYPE_IDS = { id: 23, is_featured: 16, improvements: 3802, fixes: 3802, patches: 3802, created_at: 1114, updated_at: 1114 }
const TEXT_TYPE_ID = 25
const realFetch = globalThis.fetch

const asSqlText = (value) => {
  if (value === null) return null
  if (typeof value === 'boolean') return value ? 't' : 'f'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url)
  if (!url.hostname.endsWith(DB_HOST)) return realFetch(input, init)

  const { query, params } = JSON.parse(init.body)
  const [, selected] = /^select (.+?) from "changelogs"/.exec(query) ?? []
  if (!selected) return Response.json({ message: `no fixture for: ${query}` }, { status: 400 })
  const columns = [...selected.matchAll(/"(\w+)"/g)].map((match) => match[1])
  const rows = readRows()
  const found = query.includes(' where ') ? rows.filter((row) => params.includes(row.version)) : rows
  return Response.json({
    command: 'SELECT',
    rowCount: found.length,
    rowAsArray: true,
    fields: columns.map((name) => ({ name, dataTypeID: TYPE_IDS[name] ?? TEXT_TYPE_ID })),
    rows: found.map((row) => columns.map((name) => asSqlText(row[name]))),
  })
}
