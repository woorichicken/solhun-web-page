#!/usr/bin/env bash
set -euo pipefail

# This verification renders public pages without contacting the production database: the build and the server under test
# (playwright.config.ts) both read tests/seo/fixtures/changelogs.json.
export DATABASE_URL="postgresql://test:test@db.changelog.test/test"
FAKE_DATABASE="$PWD/tests/seo/fake-changelog-db.cjs"
export NEXT_PUBLIC_SITE_URL="https://climanager.solhun.com"
export ASSET_PREFIX=""
export REDIRECT_LEGACY_HOSTS="0"
export NEXT_TELEMETRY_DISABLED=1
pnpm exec tsc --noEmit
NODE_OPTIONS="--require \"$FAKE_DATABASE\"" pnpm build
pnpm exec playwright install chromium
pnpm test:seo
