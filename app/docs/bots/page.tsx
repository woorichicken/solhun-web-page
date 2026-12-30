import type { Metadata } from "next"
import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"
import { SITE_URL } from "@/lib/site"
import { DocsMobileToc, DocsSidebar } from "../ai-control-api/docs-sidebar"

const PAGE_TITLE = "Bots"
const PAGE_DESCRIPTION =
  "Create a bot in CLI Manager, edit its memory and wake it with a message, an Autocron schedule or a webhook."

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/docs/bots" },
  openGraph: {
    type: "article",
    url: "/docs/bots",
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

const PAGE_URL = `${SITE_URL}/docs/bots`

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
    id: "create",
    label: "Create a bot",
    body: (
      <>
        <p>
          In the sidebar section headed <strong>Bots</strong> and <strong>Leads</strong>, choose
          {" "}<strong>Bots</strong> and click <strong>New bot</strong>. Use lowercase letters,
          digits and dashes for the name, such as <strong>release-notes</strong>. Describe the bot’s role
          if you like, then click <strong>Create</strong>.
        </p>
        <p>
          If the section is hidden, open <strong>Settings › Sidebar</strong>, turn on <strong>Show Bots</strong> and
          click <strong>Save</strong>.
        </p>
        <p>
          To change the bot’s picture, right-click the bot, choose <strong>Bot settings…</strong> and click
          the picture.
        </p>
        <p>
          Choose <strong>Leads</strong> to see the sessions with the <strong>Lead</strong> role and how many
          sessions are below each one. To give a session that role, right-click it and choose
          {" "}<strong>Role › Lead</strong>.
        </p>
      </>
    ),
  },
  {
    id: "wake",
    label: "Wake the bot",
    body: (
      <>
        <p>
          Right-click the bot in the sidebar and choose <strong>Bot settings…</strong> to check
          which command <strong>Wake starts</strong> will run. The default is <strong>claude</strong>.
        </p>
        <p>
          Type one line of work, such as “Summarize your open checklist items.” Click <strong>Wake</strong>.
          The bot uses its open session or resumes its last conversation when possible. Click <strong>Talk</strong> to
          see the reply.
        </p>
        <p>
          Open <strong>Work</strong> from the sidebar’s view menu to see every bot, what is running below it
          and the questions waiting for you. Work opens as a <strong>Tree</strong>. Use the buttons at the top to
          switch to <strong>List</strong> or <strong>Teams</strong>.
        </p>
        <p>
          An answer you haven’t handled is marked <strong>Your turn</strong>. The mark goes away when you reply or
          press <strong>Done</strong>.
        </p>
      </>
    ),
  },
  {
    id: "memory",
    label: "Edit memory",
    body: (
      <>
        <p>
          At the start of a new conversation, CLI Manager asks the bot to read <strong>Soul</strong> for its role
          and <strong>Memory</strong> for notes. Keep tasks in checklist items assigned to the bot.
        </p>
        <p>
          Under <strong>Memory</strong>, click <strong>Edit</strong>, add a note and press ⌘S. To schedule memory cleanup,
          choose <strong>New tidy-up job</strong> under <strong>Autocron</strong>. After a cleanup,
          {" "}<strong>Undo last tidy-up</strong> is available until the notes change.
        </p>
        <p>
          Other Macs in your <Link href="/docs/your-macs#group" className="underline underline-offset-2">Mac group</Link> keep
          read-only copies of <strong>Soul</strong> and <strong>Memory</strong>. If the bot’s Mac is offline,
          select the bot on another Mac and check the <strong>As of</strong> time above each copy.
          You can edit the original when the bot’s Mac reconnects. A copy holds the first 32,000 characters of
          each file. It is deleted if the bot’s Mac does not answer for 30 days.
        </p>
        <p>
          To add the same text whenever a Claude Code conversation starts or is compacted, open
          {" "}<strong>Settings › Hooks</strong> (Preview), click <strong>New hook</strong> and choose the bot
          under <strong>For</strong>. The bot’s page lists its hooks under <strong>Hooks</strong>.
        </p>
      </>
    ),
  },
  {
    id: "schedule",
    label: "Schedule a wake",
    body: (
      <>
        <p>
          Under <strong>Autocron</strong>, click <strong>New job that wakes release-notes</strong> (the button
          uses your bot’s name). Edit the <strong>Prompt</strong> and choose a time under <strong>When</strong>,
          such as <strong>Weekdays 09:00</strong>.
        </p>
        <p>
          Click <strong>Save</strong> to schedule the job. To try the job immediately, choose
          {" "}<strong>Save &amp; run now</strong>. Expand the job to see its next run and last result.
        </p>
        <p>
          A job that runs something else can appear on the bot’s page too. In the job’s form, choose the bot
          under <strong>Belongs to</strong>. The job does not wake the bot.
        </p>
      </>
    ),
  },
  {
    id: "webhooks",
    label: "Set up a webhook",
    body: (
      <>
        <p>
          A webhook lets a trusted sender wake one bot with an event. On the bot’s Mac, open
          {" "}<strong>Settings › Bots</strong> and turn on <strong>Enable webhooks</strong>.
        </p>
        <ol className="list-decimal pl-6 flex flex-col gap-2">
          <li>
            Under <strong>New webhook</strong>, enter a name, choose a <strong>Local bot</strong> with limited
            permissions and select the <strong>Authentication</strong> method your sender uses.
          </li>
          <li>
            Click <strong>Create webhook</strong>. Save the secret now. CLI Manager shows it only once.
          </li>
          <li>
            Have the sender make an authenticated POST to the URL under <strong>Configured webhooks</strong>.
            That URL works only on this Mac. For other senders, open <strong>Receive from outside this Mac</strong>.
          </li>
        </ol>
      </>
    ),
  },
]

const groups = [{ label: PAGE_TITLE, items: sections.map(({ id, label }) => ({ id, label })) }]

export default function BotsPage() {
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
                A bot is a named agent with its own folder, notes and one session at a time. Click its name in
                the sidebar to chat, or give it work on a schedule.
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
