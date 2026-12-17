import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Documentation",
  description: "Learn how to use CLI Manager: installation, agent sessions, the AI Control API, plugins and remote hosts.",
  alternates: { canonical: "/docs" },
  openGraph: {
    type: "website",
    url: "/docs",
    title: "Documentation | CLI Manager",
    description: "Learn how to use CLI Manager: installation, agent sessions, the AI Control API, plugins and remote hosts.",
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: "CLI Manager" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Documentation | CLI Manager",
    description: "Learn how to use CLI Manager: installation, agent sessions, the AI Control API, plugins and remote hosts.",
    images: ["/og-climanager.png"],
  },
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
