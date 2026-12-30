import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { RemoteHostsView } from "./view"

// 원격 호스트 가이드. 정본은 CLI Manager 저장소의 docs/decisions/0021(호스트 목록·Check·Claude 계정) · 0018(ssh + tmux 원격 세션) ·
// docs/architecture/control-api.md 「Remote hosts」 · README 「Remote Hosts」다. 글은 content.ts(영어 · 한국어), 화면은 view.tsx.
// 기준: 앱 1.68.0(2026-12-30). 폰의 별표는 docs/decisions/0032를 따른다.
const PAGE_TITLE = "Remote hosts"
const PAGE_DESCRIPTION =
  "Run CLI Manager agent sessions on a server or on another Mac of yours over SSH. Add hosts, choose a Claude account, check connections and see what happens on a drop."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/remote-hosts" },
  openGraph: {
    type: "article",
    url: "/docs/remote-hosts",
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

const PAGE_URL = `${SITE_URL}/docs/remote-hosts`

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
  dateModified: "2026-12-30",
  author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  about: { "@type": "SoftwareApplication", name: "CLI Manager" },
}

export default function RemoteHostsPage() {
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
      <RemoteHostsView />
    </>
  )
}
