import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { PluginsView } from "./view"

// 플러그인 작성 가이드. 정본은 CLI Manager 저장소의 docs/architecture/plugins.md(계약) · docs/decisions/0016(신뢰 모델) ·
// tests/fixtures/plugins/hello-todos(예제)다. 글은 content.ts(영어 · 한국어), 화면은 view.tsx, 그림은 diagram.tsx, 예제 코드는 code.ts.
// 기준: 앱 1.64.0(2026-12-26).
const PAGE_TITLE = "Writing a plugin"
const PAGE_DESCRIPTION =
  "Build a CLI Manager plugin with a manifest, a JSON-lines server and a sandboxed panel. Includes installation steps and a minimal example."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/plugins" },
  openGraph: {
    type: "article",
    url: "/docs/plugins",
    title: `${PAGE_TITLE} | CLI Manager`,
    description: PAGE_DESCRIPTION,
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | CLI Manager`,
    description: PAGE_DESCRIPTION,
    images: ["/og-climanager.png"],
  },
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
  dateModified: "2026-12-26",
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
