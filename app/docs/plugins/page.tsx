import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { PluginsView } from "./view"

// 플러그인 작성 가이드. 정본은 CLI Manager 저장소의 docs/architecture/plugins.md(계약) · docs/decisions/0016(신뢰 모델) ·
// tests/fixtures/plugins/hello-todos(예제)다. 글은 content.ts(영어 · 한국어), 화면은 view.tsx, 그림은 diagram.tsx, 예제 코드는 code.ts.
// 기준: 앱 1.40.0(2026-11-30).
const PAGE_TITLE = "Writing a plugin"
const PAGE_DESCRIPTION =
  "Add a panel or an @ menu group to CLI Manager with a folder: the manifest, the server's JSON lines, the sandboxed panel, installing from a folder or GitHub, and a minimal example. In English and Korean."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/plugins" },
}

const PAGE_URL = `${SITE_URL}/docs/plugins`

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Documentation", item: `${SITE_URL}/docs` },
    { "@type": "ListItem", position: 3, name: PAGE_TITLE, item: PAGE_URL },
  ],
}

const techArticleJsonLd = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  mainEntityOfPage: { "@type": "WebPage", "@id": PAGE_URL },
  inLanguage: "en",
  dateModified: "2026-12-03",
  author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  about: { "@type": "SoftwareApplication", name: "CLI Manager" },
}

export default function PluginsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(techArticleJsonLd) }}
      />
      <PluginsView />
    </>
  )
}
