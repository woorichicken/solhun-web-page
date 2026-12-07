import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "CLI Manager vs Plain CLI Agents in Terminal Windows" },
  description:
    "Why run Claude Code, Codex and Antigravity in CLI Manager instead of separate terminal windows: one sidebar, hook-based status, in-app diff review, worktrees and the AI Control API.",
  alternates: { canonical: "/compare/cli-agents" },
}

export default function CompareCliAgentsLayout({ children }: { children: React.ReactNode }) {
  return children
}
