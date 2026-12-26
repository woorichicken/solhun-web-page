# CLI Manager website

Next.js App Router marketing/documentation site. `main` deploys production on Vercel; prepare feature PRs and obtain approval before merging.

## SEO and content

- `lib/site.ts`: canonical production URL; `NEXT_PUBLIC_SITE_URL` is a build-time override.
- `lib/guides.ts`: workflow guide content, source links and actual review date. `app/guides/[slug]/page.tsx` renders static pages and matching metadata/JSON-LD; `/guides`, sitemap and llms consume the same list.
- `app/sitemap.ts`: public 200 pages only; no admin/API routes. Update `lastModified` only for actual content changes.
- `/changelog/<version>` (`app/changelog/[version]/`): one release, by its version without `v`. Words come from the database (`lib/releases.ts`), before/after pictures from `content/changelog/<version>.json` and `public/changelog/<version>/` (`lib/changelog-shots.ts`). Only releases with pictures are in the sitemap. `pnpm build` stops when a picture is missing or the file is malformed. New ones: write `scripts/changelog-shots/scenes/<version>.mjs` before the release, run `scripts/changelog-shots/after-release.sh take <version>`, look, then `publish <version> <commit>` after it (`scripts/changelog-shots/README.md`). A release never waits for them.
- `/roadmap` and `/feedback` are retired (2026-12-26): `next.config.mjs` sends both to `/` with a temporary redirect. Their data, `/admin/roadmap`, `/admin/feedback` and `/api/roadmaps` stay; deleting feedback needs `ADMIN_API_KEY`, checked in the action itself. Every export of a `"use server"` file is callable from any public URL, so `app/admin/feedback/actions.ts` holds the admin delete only.
- `/docs/ai-control-api`: routes live in `endpoints.ts`, MCP tools in `tools.ts`, both grouped by the same `ref-*` ids. `node scripts/check-control-api.mjs --ref v<version>` compares them with the app's code at that tag (exit 1 = something is missing; run it at every app release). Routes only Macs use between themselves go in its `LEFT_OUT` list with a reason, not on the page. Old `#anchors` stay; a link into a folded group opens it (`reference-groups.tsx`).
- `/docs/how-it-runs`, `/docs/plugins` and `/docs/remote-hosts` carry English and Korean in one `content.ts`: change both, and `dateModified` in `page.tsx`.
- Existing `/docs/*` pages must override parent Open Graph and Twitter values as well as canonical.
- No hreflang for client-only language switches. Add it only for separately crawlable, reciprocal translations.
- `components/google-analytics.tsx`: production-host-only page views and `download_click`. Download clicks are not completed installations. Manual page views preserve only the six standard utm_* campaign keys; other query parameters are excluded. Check GA4 Enhanced Measurement history events before interpreting page-view totals.
- `public/solhun-icon.png`: 192px derivative for small logos/icons. Keep the 1024px source for future artwork.

## Verification

- `pnpm typecheck` and `pnpm test:seo` (after build) cover metadata, sitemap, robots, structured data, guide navigation, desktop/mobile rendering and analytics dispatch. `playwright.config.ts` uses one worker and a bounded production server on 127.0.0.1:3417.
- `bash scripts/verify-seo.sh` builds and runs that focused check with production DB access disabled; output: `seo-results/`. It is heavy work: select a host with `remote-job-runner/scripts/pick-host.mjs` first, then run through a folder job or `heavy-run` on the selected host.
- `tests/seo/fake-changelog-db.cjs` answers the changelog queries of the server under test from `tests/seo/fixtures/changelogs.json`; no test reads the production database.
- This repository has no `mini` remote. Do not invent one. For a folder job exclude `.env*`, `.next/` and `seo-results/`, fetch `seo-results` (and `.next` only when needed for local preview), and run `bash scripts/verify-seo.sh`.
- Never solve or submit CAPTCHA automatically. Close only the servers/browsers started by this task using their precise PIDs.
