import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Feature Gallery",
  description: "See CLI Manager screenshots: Chat, Work, the Inbox, bots, the phone view, checklists, diff review and Git worktrees.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    type: "website",
    url: "/gallery",
    title: "Feature Gallery | CLI Manager",
    description: "See CLI Manager screenshots: Chat, Work, the Inbox, bots, the phone view, checklists, diff review and Git worktrees.",
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: "CLI Manager" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Feature Gallery | CLI Manager",
    description: "See CLI Manager screenshots: Chat, Work, the Inbox, bots, the phone view, checklists, diff review and Git worktrees.",
    images: ["/og-climanager.png"],
  },
}

// JSON-LD Structured Data for Gallery Page
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ImageGallery",
  name: "CLI Manager Feature Gallery",
  description:
    "Screens of CLI Manager: Chat, Work, the Inbox, bots, the phone view, checklists, diff review and Git worktrees.",
  about: {
    "@type": "SoftwareApplication",
    name: "CLI Manager",
    applicationCategory: "DeveloperApplication",
  },
  image: [
    "/changelog/1.63.0/chat-reply-after-full.webp",
    "/changelog/1.67.0/work-tree-after-full.webp",
    "/changelog/1.68.0/inbox-tab-after.webp",
    "/screenshots/ai-control-session.webp",
    "/screenshots/diff-review.webp",
    "/screenshots/git-panel.webp",
    "/screenshots/app-dashboard.webp",
    "/screenshots/playground.webp",
  ],
}

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  )
}
