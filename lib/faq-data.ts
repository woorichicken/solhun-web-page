export interface FAQItem {
  question: string
  answer: string
}

export const faqData: FAQItem[] = [
  {
    question: "What is CLI Manager?",
    answer:
      "CLI Manager is a free, open-source macOS desktop app for managing CLI agents and projects. Run Claude Code, Codex and other terminal tools side by side, name sessions by role, and review changes before merging.",
  },
  {
    question: "Which CLI tools are supported?",
    answer:
      "You can add any CLI tool like Claude Code, Codex, Antigravity, and even apps. Switch freely between them with no vendor lock-in.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes. CLI Manager is free and open source under the MIT license. Download the macOS build or build it from the GitHub repository. AI providers may charge separately for the agents and models you use.",
  },
  {
    question: "Do you support Windows/Linux?",
    answer:
      "The published desktop builds support macOS on Apple Silicon and Intel. Check the roadmap for Windows and Linux plans; this site does not provide a release date for either platform.",
  },
  {
    question: "Can an AI agent control CLI Manager?",
    answer:
      "Yes. The AI Control API (Settings > Agents) is on by default since v1.52.0, and you can switch it off there. It lets Claude Code, Codex or a script open terminal sessions, send prompts and read the screen over a local-only, token-protected connection. While it is on, the agent can work in any session in the app — including ones you opened — and each session it works in turns green. Disconnect AI releases the current interaction, but a later API call can access the session again. Switch the API off to end its access.",
  },
  {
    question: "Does CLI Manager keep my AI requests offline?",
    answer:
      "No. CLI Manager runs your terminal sessions on your Mac, or on a remote host you configure. The CLI tools you launch can send prompts and code to their AI providers under those providers' settings and policies. The website also uses analytics. Review permissions, provider settings and the privacy policy before working with sensitive code.",
  },
]
