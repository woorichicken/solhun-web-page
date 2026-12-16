import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Feature Gallery",
  description: "See CLI Manager screenshots: agent sessions, diff review, Git worktrees, port management, terminal templates and session notes.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    type: "website",
    url: "/gallery",
    title: "Feature Gallery | CLI Manager",
    description: "See CLI Manager screenshots: agent sessions, diff review, Git worktrees, port management, terminal templates and session notes.",
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: "CLI Manager" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Feature Gallery | CLI Manager",
    description: "See CLI Manager screenshots: agent sessions, diff review, Git worktrees, port management, terminal templates and session notes.",
    images: ["/og-climanager.png"],
  },
}

// JSON-LD Structured Data for Gallery Page
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ImageGallery",
  name: "CLI Manager Feature Gallery",
  description:
    "Visual showcase of CLI Manager features including worktree management, Git integration, port monitoring, and terminal templates.",
  about: {
    "@type": "SoftwareApplication",
    name: "CLI Manager",
    applicationCategory: "DeveloperApplication",
  },
  image: [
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
