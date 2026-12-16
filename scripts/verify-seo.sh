#!/usr/bin/env bash
set -euo pipefail

# This verification renders public pages without contacting the production database.
export DATABASE_URL=""
export NEXT_PUBLIC_SITE_URL="https://climanager.solhun.com"
export ASSET_PREFIX=""
export REDIRECT_LEGACY_HOSTS="0"
export NEXT_TELEMETRY_DISABLED=1
pnpm exec tsc --noEmit
pnpm build
pnpm exec playwright install chromium
pnpm test:seo
