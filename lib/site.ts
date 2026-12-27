// 사이트의 정식(canonical) 주소를 한 곳에서 정한다.
// solhun.com → climanager.solhun.com 이전 때 코드를 고치지 않고 Vercel 환경변수
// NEXT_PUBLIC_SITE_URL 만 바꾸면 metadataBase·canonical·sitemap·robots·llms.txt 가 함께 바뀐다.
// (이전 절차: docs/domain-migration-climanager.md)

// www.solhun.com 은 이제 다른 사이트(개인 소개)다 — 기본값이 그쪽을 가리키면 env 없는 빌드의 canonical·sitemap 이 남의 사이트로 찍힌다.
const DEFAULT_SITE_URL = "https://climanager.solhun.com"

// NEXT_PUBLIC_* 는 빌드 시점에 문자열로 박힌다 → 값을 바꾸면 반드시 재배포해야 반영된다.
// 끝 슬래시를 떼서 `${SITE_URL}/path` 조합이 `//path` 가 되지 않게 한다.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "")

export const SITE_HOST = new URL(SITE_URL).hostname

// GA 는 "실제 프로덕션 도메인"에서만 추적한다(localhost·vercel.app 프리뷰 제외).
export const PROD_HOSTS = Array.from(new Set([SITE_HOST, "climanager.solhun.com"]))

export const API_DOCS_HREF = "/docs/ai-control-api"

export const DOCS_LINKS = [
  { href: API_DOCS_HREF, label: "AI Control API" },
  { href: "/docs/bots", label: "Bots" },
  { href: "/docs/your-macs", label: "Your Macs" },
  { href: "/docs/how-it-runs", label: "How agents run" },
  { href: "/docs/plugins", label: "Plugins" },
  { href: "/docs/remote-hosts", label: "Remote hosts" },
]
