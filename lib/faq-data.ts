export interface FAQItem {
  question: string
  answer: string
}

export const faqData: FAQItem[] = [
  {
    question: "What is CLI Manager?",
    answer:
      "CLI Manager is a free, open-source macOS app for running CLI agents across your projects. Run Claude Code, Codex, Antigravity, OpenCode and other terminal tools side by side, answer them in Chat or from your phone, and review their changes before merging.",
  },
  {
    question: "Which CLI tools are supported?",
    answer:
      "Claude Code, Codex, Antigravity and OpenCode are built in. CLI Manager shows their conversations and status, and picks the conversation up again after a restart. Antigravity and OpenCode support is in Preview. Any other command-line tool runs as a normal terminal session, and you can save its command as a template.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes. CLI Manager is free and open source under the MIT license. Download the macOS build or build it from the GitHub repository. AI providers may charge separately for the agents and models you use.",
  },
  {
    question: "Do you support Windows/Linux?",
    answer:
      "The published desktop builds support macOS on Apple Silicon and Intel. This site does not provide a release date for Windows or Linux.",
  },
  {
    question: "Can an AI agent control CLI Manager?",
    answer:
      "Yes. The AI Control API (Settings > Agents) is on by default since v1.52.0, and you can switch it off there. It lets Claude Code, Codex or a script open terminal sessions, send prompts and read the screen over a local-only, token-protected connection. While it is on, the agent can work in any session in the app, including ones you opened. Each session it works in turns green. To end its access, switch the API off in Settings > Agents.",
  },
  {
    question: "Can I use it from my phone?",
    answer:
      "Yes. Turn it on in Settings › Phone. You can read and answer your agents, see the Inbox and run scheduled jobs. Your phone reaches the Mac over Tailscale, and nothing is opened to the internet.",
  },
  {
    question: "Can I use it with several Macs?",
    answer:
      "Yes, in Preview. Add your Macs in Settings › Remote hosts. You then see their sessions in one sidebar and can start new ones there. Notices, Autocron jobs, checklists, loops and the Inbox are shared between Macs in a group.",
  },
  {
    question: "Do my sessions keep running when I quit the app?",
    answer:
      "They can. Turn on Keep Sessions Across Restarts in Settings › Terminal (Preview). When you quit, the app then offers to keep the sessions you opened after that, and picks them up when you open it again.",
  },
  {
    question: "Does CLI Manager keep my AI requests offline?",
    answer:
      "No. CLI Manager runs your terminal sessions on your Mac, or on a remote host you configure. The CLI tools you launch can send prompts and code to their AI providers under those providers' settings and policies. The website also uses analytics. Review permissions, provider settings and the privacy policy before working with sensitive code.",
  },
]
