import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "CLI Manager vs Antigravity and Cursor" },
  description:
    "How CLI Manager compares with the Antigravity and Cursor editors: run Claude Code, Codex and Antigravity side by side, see every project at a glance, and switch tools without lock-in.",
  alternates: { canonical: "/compare/antigravity-cursor" },
}

export default function CompareAntigravityCursorLayout({ children }: { children: React.ReactNode }) {
  return children
}
