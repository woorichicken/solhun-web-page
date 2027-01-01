import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { HowItRunsView } from "./view"

// 이 페이지는 제품 기능 설명이 아니라 「한 사람이 CLI Manager 로 에이전트 팀을 돌리는 예시 설정」이다.
// 정본은 그 사람의 본부 폴더(README · roles/team-lead.md · flows/README.md · bin/team-lead.mjs)와 housekeeping-round 스킬이다.
// 글은 content.ts(영어 · 한국어), 화면은 view.tsx(언어 전환 · 그림 점 → 아래 설명 · 메모 · 복사), 그림은 diagrams.tsx.
// 앱에 대한 설명의 기준: 앱 1.68.0(2026-12-30). 예시 설정의 기준: 2026-12-01. 팀장 가이드(flows/팀장/)와 런처 ⑤(--guide)가 본부에 들어가 「Planned/예정」 표시를 뗐다.

const PAGE_TITLE = "How a team of agents runs"
const PAGE_DESCRIPTION =
  "An example of running an AI agent team in CLI Manager: chief, lead and work sessions, shared folders and role guides. Available in English and Korean."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/how-it-runs" },
  openGraph: {
    type: "article",
    url: "/docs/how-it-runs",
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

const PAGE_URL = `${SITE_URL}/docs/how-it-runs`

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

export default function HowItRunsPage() {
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
      <HowItRunsView />
    </>
  )
}
