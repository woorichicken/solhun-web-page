"use client"

import Link from "next/link"
import { SITE_URL } from "@/lib/site"
import { PageWrapper } from "../../components/page-wrapper"
import DocumentationSection from "../../components/documentation-section"

const DOCS_TITLE = "Documentation"
const DOCS_DESCRIPTION =
  "Learn how to use CLI Manager to organize Claude Code, Codex, Antigravity and OpenCode. Complete guides, tutorials, and API references."

const DOCS_URL = `${SITE_URL}/docs`

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: DOCS_TITLE, item: DOCS_URL },
  ],
}

const collectionPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: DOCS_TITLE,
  description: DOCS_DESCRIPTION,
  url: DOCS_URL,
  mainEntityOfPage: { "@type": "WebPage", "@id": DOCS_URL },
  inLanguage: "en",
  dateModified: "2026-12-30",
  author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
  about: { "@type": "SoftwareApplication", name: "CLI Manager" },
}

// 개별 가이드 페이지 목록. 새 가이드를 만들면 여기와 app/sitemap.ts 에 같이 추가한다.
const GUIDES = [
  {
    href: "/guides",
    title: "Practical workflow guides",
    description:
      "Set up your Mac, organize Claude Code and Codex sessions, isolate work with Git worktrees, review agent diffs, and recover a blocked session.",
    badge: "Start here",
  },
  {
    href: "/docs/ai-control-api",
    title: "AI Control API",
    description:
      "Let Claude Code, Codex or a script open sessions, send prompts and read the screen — in terminals you can watch. Also inbox, checklists, bots, the Browser tab and settings. Setup, MCP, REST and safety rules.",
    badge: "MCP and REST",
  },
  {
    href: "/docs/bots",
    title: "Bots",
    description: "Create a bot, edit its memory and wake it with a message, a schedule or a webhook.",
    badge: "Automation",
  },
  {
    href: "/docs/your-macs",
    title: "Your Macs",
    description: "Connect another Mac, share work with a group and run a session on the other Mac.",
    badge: "Remote sessions",
  },
  {
    href: "/docs/how-it-runs",
    title: "How a team of agents runs",
    description:
      "An example setup: a chief session, a lead per domain and their work sessions. The shared folder, how a lead starts, and how lead guides stay current.",
    badge: "Example setup",
  },
  {
    href: "/docs/plugins",
    title: "Writing a plugin",
    description:
      "Add a panel or a message box menu with a folder: the manifest, the server's JSON lines, the sandboxed panel, installing from a folder or GitHub, and a minimal example.",
    badge: "Since v1.40",
  },
  {
    href: "/docs/remote-hosts",
    title: "Remote hosts",
    description:
      "Run sessions on a server or on another Mac of yours over ssh: add it, Check it, pick a Claude account, and see what happens when the connection drops.",
    badge: "Since v1.43",
  },
]

export default function DocsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
      />
      <PageWrapper>
        {/* Documentation Section */}
        <DocumentationSection />

        {/* Guides */}
        <section
          aria-labelledby="guides-heading"
          className="w-full border-b border-[rgba(55,50,47,0.12)] px-4 sm:px-6 md:px-12 py-12 flex flex-col items-center gap-6"
        >
          <h2 id="guides-heading" className="text-[#49423D] text-2xl sm:text-3xl font-semibold font-sans tracking-tight">
            Guides
          </h2>
          <ul className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-4">
            {GUIDES.map((guide) => (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="h-full bg-white rounded-lg border border-[rgba(55,50,47,0.12)] p-5 flex flex-col gap-2 hover:border-[rgba(55,50,47,0.3)] transition-colors"
                >
                  <span className="w-fit px-2 py-0.5 rounded-full bg-[#F5F5F4] text-[#37322F] text-xs font-medium font-sans">
                    {guide.badge}
                  </span>
                  <span className="text-[#37322F] text-lg font-semibold font-sans">{guide.title} →</span>
                  <span className="text-[#605A57] text-sm leading-6 font-sans">{guide.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </PageWrapper>
    </>
  )
}
