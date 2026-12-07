export interface FAQItem {
  question: string
  answer: string
}

export const faqData: FAQItem[] = [
  {
    question: "What is Solhun?",
    answer:
      "Solhun is a manager app that lets you manage multiple CLI agents (Claude Code, Codex, Antigravity, etc.) and projects all in one place.",
  },
  {
    question: "Which CLI tools are supported?",
    answer:
      "You can add any CLI tool like Claude Code, Codex, Antigravity, and even apps. Switch freely between them with no vendor lock-in.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes. CLI Manager is free and open source under the MIT license (since v1.5.0). Download the macOS build or build it from the GitHub repository.",
  },
  {
    question: "Do you support Windows/Linux?",
    answer:
      "Currently, only Mac is supported. Windows is coming soon. Linux is not yet on the roadmap.",
  },
  {
    question: "Can an AI agent control CLI Manager?",
    answer:
      "Yes, if you turn it on. The AI Control API (Settings > Agents, off by default) lets Claude Code, Codex or a script open terminal sessions, send prompts and read the screen over a local-only, token-protected connection. While it is on, the agent can work in any session in the app — including ones you opened — and each session it works in turns green. Disconnect AI stops it in that session; switching the API off ends its access.",
  },
  {
    question: "Is my data safe?",
    answer:
      "Solhun doesn't send any data externally. Everything is processed locally, and it's Apple notarized for your security.",
  },
]
