import { faqData } from "./faq-data"
import { SITE_URL } from "./site"

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "CLI Manager",
  url: SITE_URL,
  inLanguage: "en",
}

export const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#application`,
  name: "CLI Manager",
  url: SITE_URL,
  image: `${SITE_URL}/og-climanager.png`,
  license: "https://github.com/woorichicken/CLI_manager/blob/main/LICENSE",
  isAccessibleForFree: true,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS",
  description:
    "Free, open-source macOS app that runs Claude Code, Codex, Antigravity and OpenCode side by side. Agents can open terminal sessions you can watch and take over.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
  },
  featureList: [
    "Claude Code, Codex, Antigravity and OpenCode in one dashboard",
    "Chat view to read and answer agents",
    "Work: one list of questions from every session (Preview)",
    "Inbox for requests from agents",
    "Bots with their own notes and schedule (Preview)",
    "Phone access over Tailscale",
    "Sessions on several Macs in one sidebar (Preview)",
    "Checklists shared by you and your agents",
    "Rename CLI agents to define their roles",
    "Switch between VS Code, Cursor, and other editors instantly",
    "Organize all projects in one workspace",
    "AI Control API: let an AI drive terminal sessions you can watch and take over",
    "A status dot for every agent session, and usage alerts",
    "Autocron jobs on a schedule, and a dashboard for Claude Code /loop sessions",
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
