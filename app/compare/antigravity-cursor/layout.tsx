import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"

const PAGE_TITLE = "CLI Manager vs Antigravity and Cursor"
const PAGE_DESCRIPTION =
  "Compare workflows for CLI Manager, Antigravity and Cursor: terminal sessions, project navigation, worktrees, review and choosing an editor."

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/compare/antigravity-cursor" },
  openGraph: {
    type: "article",
    url: "/compare/antigravity-cursor",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og-climanager.png"],
  },
}

const PAGE_URL = `${SITE_URL}/compare/antigravity-cursor`

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: PAGE_TITLE, item: PAGE_URL },
  ],
}

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: PAGE_URL,
  mainEntityOfPage: { "@type": "WebPage", "@id": PAGE_URL },
  inLanguage: "en",
  dateModified: "2026-12-17",
  author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  about: { "@type": "SoftwareApplication", name: "CLI Manager" },
}

export default function CompareAntigravityCursorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {children}
    </>
  )
}
