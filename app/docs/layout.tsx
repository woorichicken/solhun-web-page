import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Documentation",
  description: "Learn how to use CLI Manager to organize Claude Code, Codex and Antigravity. Complete guides, tutorials, and API references.",
  openGraph: {
    url: "./",
    title: "CLI Manager Documentation - Getting Started Guide",
    description: "Learn how to use CLI Manager to organize Claude Code, Codex and Antigravity. Complete guides, tutorials, and API references.",
    images: [
      {
        url: "/og-climanager.png",
        width: 1200,
        height: 630,
        alt: "CLI Manager Documentation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CLI Manager Documentation - Getting Started Guide",
    description: "Learn how to use CLI Manager. Complete guides, tutorials, and API references.",
    images: ["/og-climanager.png"],
  },
  alternates: {
    canonical: "/docs",
  },
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
