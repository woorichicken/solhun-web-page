import type { Metadata } from "next"
import Link from "next/link"
import { notFound, permanentRedirect } from "next/navigation"
import { PageWrapper } from "@/components/page-wrapper"
import type { Changelog, ChangelogItem } from "@/lib/db"
import { findReleaseShots } from "@/lib/changelog-shots"
import { toReleaseHighlight } from "@/lib/recent-releases"
import { isVersion, releasePath, withoutV } from "@/lib/release-version"
import { getNeighbours, getRelease, type ReleaseLink } from "@/lib/releases"
import { SITE_URL } from "@/lib/site"
import { ReleaseContents } from "./release-contents"
import { ScreenComparison } from "./screen-comparison"

type ReleasePageProps = { params: { version: string } }

const DEFAULT_OG_IMAGE = "/og-climanager.png"
const SCREENS_TITLE = "What changed on screen"
const NOTES_TITLE = "Everything in this release"

export const dynamic = "force-dynamic"

async function loadRelease(param: string) {
  const version = withoutV(param)
  if (!isVersion(version)) notFound()
  if (param !== version) permanentRedirect(releasePath(version))
  const release = await getRelease(version)
  if (!release) notFound()
  return { version, release, headline: toReleaseHighlight(release), shots: findReleaseShots(version) }
}

export async function generateMetadata({ params }: ReleasePageProps): Promise<Metadata> {
  const { version, release, headline, shots } = await loadRelease(params.version)
  const title = `v${version}: ${headline.title}`
  const image = { url: shots?.ogImage ?? DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: shots?.changes[0].after.alt ?? "CLI Manager" }

  return {
    title,
    description: release.description,
    alternates: { canonical: releasePath(version) },
    openGraph: {
      type: "article",
      url: releasePath(version),
      title: `${title} | CLI Manager`,
      description: release.description,
      siteName: "CLI Manager",
      locale: "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} | CLI Manager`, description: release.description, images: [image.url] },
  }
}

interface Notes {
  id: string
  label: string
  items: ChangelogItem[]
}

function notesOf({ improvements, fixes, patches }: Changelog): Notes[] {
  const lists = [
    { id: "improvements", title: "Improvements", items: improvements ?? [] },
    { id: "fixes", title: "Fixes", items: fixes ?? [] },
    { id: "patches", title: "Patches", items: patches ?? [] },
  ]
  return lists.filter(({ items }) => items.length > 0).map(({ id, title, items }) => ({ id, label: `${title} (${items.length})`, items }))
}

function NoteList({ id, label, items }: Notes) {
  return (
    <section>
      <h3 id={id} className="scroll-mt-28 text-base font-semibold text-[#37322F]">{label}</h3>
      <ul className="mt-3 ml-4 list-disc space-y-2 marker:text-gray-400">
        {items.map((item) => (
          <li key={item.text} className="pl-1 text-[15px] leading-relaxed text-[#605A57] break-words">{item.text}</li>
        ))}
      </ul>
    </section>
  )
}

function NeighbourLink({ label, release, className }: { label: string; release: ReleaseLink; className: string }) {
  return (
    <Link
      href={releasePath(release.version)}
      className={`rounded-xl border border-[rgba(55,50,47,0.12)] bg-white px-5 py-4 text-sm text-[#605A57] transition-colors hover:border-[rgba(55,50,47,0.35)] ${className}`}
    >
      {label}
      <span className="mt-1 block font-medium text-[#37322F]">v{release.version} · {release.title}</span>
    </Link>
  )
}

export default async function ReleasePage({ params }: ReleasePageProps) {
  const { version, release, headline, shots } = await loadRelease(params.version)
  const { older, newer } = await getNeighbours(version)
  const notes = notesOf(release)
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Changelog", item: `${SITE_URL}/changelog` },
      { "@type": "ListItem", position: 3, name: `v${version}`, item: `${SITE_URL}${releasePath(version)}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <PageWrapper>
        <main className="w-full px-4 pb-16 font-sans md:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="flex gap-2 pt-8 text-sm text-[#605A57]">
            <Link href="/changelog" className="underline underline-offset-4">Changelog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">v{version}</span>
          </nav>

          <header className="mt-8">
            <p className="text-sm text-[#605A57]">
              <span className="font-medium text-[#37322F]">v{version}</span> · {release.date}
            </p>
            <h1 className="mt-2 max-w-3xl font-serif text-4xl font-medium leading-tight text-[#37322F] md:text-5xl">{headline.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#605A57]">{release.description}</p>
          </header>

          {shots && (
            <ReleaseContents
              groups={[
                { label: SCREENS_TITLE, items: shots.changes.map(({ id, title }) => ({ id, label: title })) },
                { label: NOTES_TITLE, items: notes.map(({ id, label }) => ({ id, label })) },
              ].filter((group) => group.items.length > 0)}
            />
          )}

          {shots && (
            <section aria-labelledby="screens" className="mt-12 border-t border-[rgba(55,50,47,0.12)] pt-10">
              <h2 id="screens" className="font-serif text-3xl font-medium text-[#37322F]">{SCREENS_TITLE}</h2>
              {shots.changes.map((change) => (
                <ScreenComparison key={change.id} change={change} version={shots.version} previousVersion={shots.previousVersion} />
              ))}
            </section>
          )}

          <section aria-labelledby="notes" className="mt-14 border-t border-[rgba(55,50,47,0.12)] pt-10">
            <h2 id="notes" className="font-serif text-3xl font-medium text-[#37322F]">{NOTES_TITLE}</h2>
            <div className="mt-6 grid gap-10 md:grid-cols-2">
              {notes.map((list) => <NoteList key={list.id} {...list} />)}
            </div>
          </section>

          <nav aria-label="Other releases" className="mt-14 grid gap-4 md:grid-cols-2">
            {older && <NeighbourLink label="← Previous release" release={older} className="" />}
            {newer && <NeighbourLink label="Next release →" release={newer} className="md:col-start-2 md:text-right" />}
          </nav>
        </main>
      </PageWrapper>
    </>
  )
}
