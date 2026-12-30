import type { Metadata } from "next"
import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"
import { guides, GUIDES_UPDATED_AT, GUIDES_UPDATED_LABEL } from "@/lib/guides"
import { SITE_URL } from "@/lib/site"

const TITLE = "CLI Manager guides for AI coding workflows"
const DESCRIPTION = "Practical guides to macOS setup, multiple Claude Code sessions, Codex collaboration, Git worktrees, code review and session recovery in CLI Manager."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/guides" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/guides",
    type: "website",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: "CLI Manager workflow guides" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-climanager.png"],
  },
}

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: TITLE,
  description: DESCRIPTION,
  url: `${SITE_URL}/guides`,
  inLanguage: "en",
  dateModified: GUIDES_UPDATED_AT,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: guides.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: guide.title,
      url: `${SITE_URL}/guides/${guide.slug}`,
    })),
  },
}

export default function GuidesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd).replace(/</g, "\\u003c") }} />
      <PageWrapper>
        <main className="w-full px-5 sm:px-8 md:px-16 py-10 text-[#49423D]">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[#605A57]">
            <Link href="/" className="underline underline-offset-4">Home</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page">Guides</span>
          </nav>
          <header className="max-w-3xl mb-10">
            <p className="text-sm font-medium uppercase tracking-wide text-[#605A57] mb-3">Practical workflows</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight">CLI Manager guides</h1>
            <p className="mt-5 text-lg leading-8 text-[#605A57]">Set up your first session, give parallel agents clear boundaries, and review their work before integrating it. Start with the task you need to finish.</p>
            <p className="mt-4 text-sm text-[#605A57]">Maintained by CLI Manager · Updated <time dateTime={GUIDES_UPDATED_AT}>{GUIDES_UPDATED_LABEL}</time></p>
          </header>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`} className="block h-full rounded-xl border border-[rgba(55,50,47,0.15)] bg-white p-6 hover:border-[#605A57] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                  <h2 className="text-xl font-semibold leading-7">{guide.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-[#605A57]">{guide.description}</p>
                  <span className="inline-block mt-5 text-sm font-medium underline underline-offset-4">Read guide <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <aside className="mt-10 rounded-xl border border-[rgba(55,50,47,0.15)] p-6">
            <h2 className="text-xl font-semibold">Looking for a reference?</h2>
            <p className="mt-3 leading-7 text-[#605A57]">The <Link href="/docs" className="underline underline-offset-4">documentation hub</Link> covers bots, your Macs, the AI Control API, plugins and remote hosts. For product screens, see the <Link href="/gallery" className="underline underline-offset-4">gallery</Link>.</p>
          </aside>
        </main>
      </PageWrapper>
    </>
  )
}
