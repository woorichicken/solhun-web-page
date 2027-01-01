import type { Metadata } from "next"
import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"
import { SITE_URL } from "@/lib/site"
import { DocsMobileToc, DocsSidebar } from "../ai-control-api/docs-sidebar"

const PAGE_TITLE = "Your Macs"
const PAGE_DESCRIPTION =
  "Connect another Mac to CLI Manager, share work in a Mac group and start a terminal session on the other Mac."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/your-macs" },
  openGraph: {
    type: "article",
    url: "/docs/your-macs",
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

const PAGE_URL = `${SITE_URL}/docs/your-macs`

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

const sections = [
  {
    id: "connect",
    label: "Connect another Mac",
    body: (
      <ol className="list-decimal pl-6 flex flex-col gap-2">
        <li>
          Open CLI Manager on both Macs. In <strong>Settings › Agents › AI Control API</strong>, check that
          {" "}<strong>Enable AI Control API</strong> is on.
        </li>
        <li>
          On both Macs, turn on <strong>Remote Login</strong> for your account in
          {" "}<strong>System Settings › General › Sharing</strong>.
        </li>
        <li>
          In CLI Manager, open <strong>Settings › Remote hosts › My Macs</strong> on both Macs.
          If you see <strong>Make these Macs a group?</strong>, skip to the next section.
        </li>
        <li>
          On the Mac you want to add, find the address and fingerprint under <strong>This Mac</strong>.
          Back on the Mac you’re using, click <strong>Add a Mac</strong>, enter the address and click <strong>Continue</strong>.
        </li>
        <li>
          If SSH asks you to sign in, check that the fingerprint matches before accepting.
          Review the list of Macs and the SSH changes.
          Click <strong>Add to my Macs</strong>.
        </li>
      </ol>
    ),
  },
  {
    id: "group",
    label: "Check your Mac group",
    body: (
      <>
        <p>
          If CLI Manager offers to group Macs you’ve already registered, review the list and click
          {" "}<strong>Make a group of 2 Macs</strong>. The count changes with your selection.
        </p>
        <p>
          Look for <strong>Registered both ways</strong> in <strong>My Macs</strong>. Each new Mac registers
          with every member. The group shares notices, Autocron jobs, checklists, loops and the inbox.
        </p>
        <p>
          A group holds up to 10 Macs, each on version 1.62 or later. <strong>Update needed</strong> marks a Mac
          with an older version.
        </p>
      </>
    ),
  },
  {
    id: "share",
    label: "Share hooks and quick replies",
    body: (
      <>
        <p>
          A hook adds your text when a Claude Code conversation starts or is compacted. To use one on several
          Macs, open <strong>Settings › Hooks</strong> (Preview), click <strong>New hook</strong> and
          choose <strong>All Macs in group</strong> or <strong>Choose Macs</strong>. Each Mac needs
          version 1.67 or later. To keep other Macs’ hooks off a Mac, turn off
          {" "}<strong>Receive hooks from other Macs</strong> there.
        </p>
        <p>
          To use another Mac’s quick replies, open <strong>Settings › Chat</strong> and choose the Mac
          under <strong>Quick replies from</strong> (Preview). You edit that list on the Mac it belongs to. This
          Mac’s own list is kept.
        </p>
        <p>
          Each Mac also keeps{" "}
          <Link href="/docs/bots#memory" className="underline underline-offset-2">read-only copies</Link> of the
          notes of bots on the other Macs, so you can read them when a Mac is off.
        </p>
      </>
    ),
  },
  {
    id: "sessions",
    label: "Start a remote session",
    body: (
      <>
        <ol className="list-decimal pl-6 flex flex-col gap-2">
          <li>
            On the other Mac, check that <strong>Sessions from other Macs</strong> is on in
            {" "}<strong>Settings › Remote hosts</strong>.
          </li>
          <li>On this Mac, click <strong>New session</strong> at the top of the sidebar.</li>
          <li>
            Choose a <strong>Project</strong> for the session, then select the other Mac under
            {" "}<strong>Where</strong>. Leave <strong>Session</strong> set to <strong>New session</strong>.
          </li>
          <li>
            Set <strong>Folder on host</strong> to a folder on that Mac. Choose a terminal or agent
            under <strong>Run</strong> and click <strong>Create</strong>.
          </li>
        </ol>
        <p>
          Keep CLI Manager open on the other Mac. You’ll find the session there under
          {" "}<strong>From other Macs</strong>, even when the Mac you started from is off.
        </p>
        <p>
          Sessions opened on the other Mac appear here too, in a folder named after that Mac, while
          {" "}<strong>Keep Sessions Across Restarts</strong> is on there. You can read them and type in them.
          Closing one here only takes it off this Mac. To end it, close it on the other Mac.
        </p>
        <p>
          To keep local sessions running too, turn on <strong>Keep Sessions Across Restarts</strong> in
          {" "}<strong>Settings › Terminal</strong> and click <strong>Save</strong> before opening them.
          Press ⌘Q and check the count on the quit button. For example, <strong>Quit, Keep 2 Sessions Running</strong>
          {" "}leaves two sessions running on this Mac. If you need phone access, Autocron or the AI Control API
          while you’re away, choose <strong>Keep Running in Background</strong>.
        </p>
      </>
    ),
  },
  {
    id: "remove",
    label: "Remove a Mac",
    body: (
      <>
        <p>
          In <strong>My Macs</strong>, click <strong>Remove from group…</strong> next to the Mac.
          Review the changes before you confirm with <strong>Remove from group</strong>.
        </p>
        <p>
          Messages queued here for sessions on that Mac are discarded, so copy them first. Copies of bot memory
          are deleted on both sides. Sessions running on that Mac continue there and leave the lists here.
        </p>
        <p>
          There’s no undo. Both sides lose their entries for each other, including saved folder
          and Claude account settings. CLI Manager removes the logins it created and closes those
          connections. SSH keys you added yourself stay in place. To rejoin, register the Mac again.
        </p>
      </>
    ),
  },
]

const groups = [{ label: PAGE_TITLE, items: sections.map(({ id, label }) => ({ id, label })) }]

export default function YourMacsPage() {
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
      <PageWrapper>
        <div className="w-full max-w-[1060px] mx-auto px-4 md:px-8 pb-20 grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
          <DocsSidebar groups={groups} />
          <article className="min-w-0 flex flex-col gap-12" lang="en">
            <header className="pt-8 pb-8 border-b border-[rgba(55,50,47,0.12)] flex flex-col gap-4">
              <Link href="/docs" className="text-[#605A57] hover:text-[#37322F] text-sm font-sans w-fit">
                ← Docs
              </Link>
              <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#37322F]">{PAGE_TITLE}</h1>
              <p className="text-lg text-[#605A57] font-sans leading-8 max-w-2xl">
                Start a session on another Mac and keep it running when you close your laptop.
                Macs in a group can open terminals on each other using your account.
              </p>
              <DocsMobileToc groups={groups} />
            </header>
            {sections.map(({ id, label, body }) => (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-heading`}
                className="flex flex-col gap-4 scroll-mt-24 text-[#605A57] text-base leading-7 font-sans [&_strong]:font-semibold [&_strong]:text-[#37322F]"
              >
                <h2 id={`${id}-heading`} className="text-[#37322F] text-2xl sm:text-3xl font-semibold font-sans tracking-tight">
                  {label}
                </h2>
                {body}
              </section>
            ))}
          </article>
        </div>
      </PageWrapper>
    </>
  )
}
