import { faqData } from "./faq-data"

export const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "CLI Manager",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS",
  description:
    "Free, open-source macOS app that runs Claude Code, Codex and Antigravity side by side. Agents can open terminal sessions you can watch and take over.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
  },
  featureList: [
    "Manage Claude Code, Codex and Antigravity in one dashboard",
    "Rename CLI agents to define their roles",
    "Switch between VS Code, Cursor, and other editors instantly",
    "Organize all projects in one workspace",
    "AI Control API: let an AI drive terminal sessions you can watch and take over",
    "Session status from official Claude Code and Codex hooks, with usage-limit meters",
    "Loop Dashboard for Claude Code /loop sessions",
    "In-app diff review that sends line comments back to the agent",
    "Git worktrees as independent workspaces",
    "Per-session memo pad",
  ],
}

export const faqPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqData.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
}
