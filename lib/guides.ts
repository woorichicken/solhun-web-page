export interface GuideSection {
  id: string
  title: string
  paragraphs: string[]
  steps?: string[]
  bullets?: string[]
}

export interface Guide {
  slug: string
  title: string
  description: string
  answer: string
  audience: string
  image: string
  imageAlt: string
  sections: GuideSection[]
  related: string[]
  references: { href: string; label: string }[]
}

export const GUIDES_UPDATED_AT = "2026-12-30"
export const GUIDES_UPDATED_LABEL = new Date(GUIDES_UPDATED_AT).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })

export const guides: Guide[] = [
  {
    slug: "getting-started-macos",
    title: "Set up CLI Manager on macOS",
    description: "Choose the right Mac download, prepare your coding CLI, open a project and run a first session in CLI Manager. Includes a first-run checklist.",
    answer: "Download the Apple Silicon or Intel build for your Mac, install the coding CLI you want to use, and open a session for an existing project. CLI Manager organizes those terminal sessions; each coding tool still needs its own installation and authentication.",
    audience: "Developers setting up their first CLI Manager workspace on a Mac.",
    image: "/screenshots/app-dashboard.webp",
    imageAlt: "CLI Manager project sidebar and an open coding-agent terminal",
    sections: [
      {
        id: "prepare",
        title: "What do you need before opening the app?",
        paragraphs: [
          "Start with a project folder you already understand and a coding CLI that works in your usual terminal. That gives you a useful reference if the first session cannot find a command or asks you to sign in. Keep your normal account and permissions; installing a terminal manager does not grant access to an AI provider.",
          "CLI Manager is free and open source. That does not make the services used by Claude Code, Codex or another CLI free. Your chosen tool's account, usage limits and billing continue to apply. Claude Code, Codex, Antigravity and OpenCode have their own rows in the menu for a new session; the last two are in Preview. You can also start with a shell session to check the project before running an agent.",
        ],
      },
      {
        id: "install",
        title: "Install the build that matches your Mac",
        paragraphs: ["Use the download links on the home page or the project's GitHub Releases page. Choose the file for your hardware rather than guessing from its filename order."],
        steps: [
          "Check About This Mac. A Mac with an Apple chip uses the arm64 download; a Mac with an Intel processor uses x64.",
          "Download the matching .dmg, open it and install CLI Manager. Follow macOS prompts for the downloaded application.",
          "Open CLI Manager. The first time, a short setup asks for your main agent and a project folder, then opens a session there. Connecting an AI agent and your phone are optional steps. Use a disposable project if you are still learning the agent.",
          "For the next session, press New session, choose the project and what to run, then create it. Claude Code and Codex sessions open in Chat. Press ⌘⇧M to see the terminal, and read any sign-in or trust question before sending a coding request.",
        ],
      },
      {
        id: "first-task",
        title: "Make the first task easy to verify",
        paragraphs: [
          "Give the agent a small request, such as explaining the project's entry points without editing files. Include the intended folder and the result you want. This checks that the terminal started in the correct project, the CLI is authenticated and the agent can read the files you expected.",
          "Rename the session to describe its purpose, such as “Explain settings flow”. Put the task, important paths and next action in its memo pad. When you switch projects or come back tomorrow, those details are more useful than a list of unnamed terminals.",
          "After the first read-only task succeeds, try one small code change. Inspect the diff and run the checks relevant to that change before committing. A friendly completion message is not evidence that the application still works.",
        ],
      },
      {
        id: "first-run-check",
        title: "Check these points before adding more sessions",
        paragraphs: ["Do not turn a setup problem into several identical failed sessions. Fix the first terminal, then repeat the workflow with a second task."],
        bullets: [
          "Command not found: verify that the same CLI starts in your normal terminal, then inspect the environment used by the session.",
          "A sign-in or permission request: read the actual prompt and complete the tool's normal authentication or approval flow.",
          "Wrong repository: inspect the working directory and branch before asking for any file changes.",
          "A remote machine: installation and login there are separate from this Mac; use the Remote hosts guide for that setup.",
        ],
      },
    ],
    related: ["multiple-claude-code-sessions", "review-agent-diffs"],
    references: [
      { href: "https://github.com/woorichicken/CLI_manager/releases/latest", label: "CLI Manager downloads on GitHub" },
      { href: "/docs/remote-hosts", label: "Remote hosts setup and limitations" },
      { href: "/docs", label: "CLI Manager documentation" },
    ],
  },
  {
    slug: "multiple-claude-code-sessions",
    title: "Manage multiple Claude Code sessions",
    description: "Organize parallel Claude Code sessions by task, workspace and role. Learn when to use separate Git worktrees and how to keep a clear handoff.",
    answer: "Give each Claude Code session one clear task and a recognizable name. Use separate Git worktrees when sessions edit independently, keep the task and next step in a memo, and review the terminal before treating a quiet session as finished.",
    audience: "Developers who already run Claude Code and need to keep several tasks understandable.",
    image: "/screenshots/app-dashboard.webp",
    imageAlt: "Named coding sessions grouped by project in the CLI Manager sidebar",
    sections: [
      {
        id: "choose-tasks",
        title: "Which tasks can run in parallel?",
        paragraphs: [
          "Good parallel tasks have separate outputs: one session explains an API, another implements a small UI change, and another reviews a completed diff. Write down the file ownership and expected result for each. If both agents must rewrite the same function, the work needs coordination before another terminal is opened.",
          "Opening two sessions in one folder does not isolate their files. Both can see the same uncommitted edits, generated files and running services. Use a separate worktree for independent implementation, or keep one session read-only while the other edits. A session name is an organizational aid, not a permission boundary.",
        ],
      },
      {
        id: "organize",
        title: "Create a sidebar you can understand at a glance",
        paragraphs: ["CLI Manager keeps project workspaces and their terminal sessions together. Sessions can be named by purpose, and a per-session memo holds the details that should survive a context switch."],
        steps: [
          "Choose a small, independent task and the workspace where its files belong.",
          "Open a Claude Code session and name it after the result, such as “Settings validation” or “Review login diff”.",
          "Give the agent the task boundary, the files it owns, the relevant checks and what it must report when finished.",
          "Record the branch, outstanding question and next action in the session memo. For a plan that several sessions share, use a checklist (⌘⇧J) that you and the agents both tick off.",
          "When reviewing another session, read its terminal and current diff before sending the next instruction.",
        ],
      },
      {
        id: "example-brief",
        title: "What should a useful task brief contain?",
        paragraphs: [
          "For example: “In this worktree, add validation for an empty display name. Own the settings form and its existing test. Leave the account API unchanged. Run the form's tests and report changed files, results and anything still unverified.” This is more actionable than asking several sessions to improve the whole application.",
          "Keep a shared integration task separate. Its job is to combine the reviewed changes and check how they work together. Two individually correct branches can still disagree about an API contract or a component prop. The person integrating them needs both the code and the assumptions each agent made.",
        ],
      },
      {
        id: "monitor",
        title: "How do you know which session needs attention?",
        paragraphs: [
          "The dot on a session is blue while its agent works, yellow when it waits for you, and green when it finished while you were away. A Claude Code session turns red when its last turn failed. Press ⌘4 to open Work (Preview), which puts the questions from every session in one list. Use the status as a cue to look at the session. A session may be waiting for a permission decision, showing an error, or sitting at a prompt after completing its work. The documented Control API distinguishes activity from an awaiting-input signal; neither is a substitute for reviewing the result.",
          "More sessions also mean more CLI usage and more local processes. Account limits, builds and development servers remain shared resources. Keep expensive checks coordinated and close resources you no longer need. When a session finishes, capture its result, inspect the diff, and decide whether it should continue with a new task or be closed.",
        ],
      },
    ],
    related: ["git-worktrees", "session-status-and-recovery", "claude-code-and-codex"],
    references: [
      { href: "/docs/ai-control-api#states", label: "Documented session states" },
      { href: "/docs/how-it-runs", label: "An example of a coordinated agent team" },
      { href: "/compare/cli-agents", label: "CLI Manager and separate terminal windows" },
    ],
  },
  {
    slug: "claude-code-and-codex",
    title: "Use Claude Code and Codex together",
    description: "Run Claude Code and Codex in one workspace with a clear implementation and review handoff. Compare results without confusing session organization with isolation.",
    answer: "Run Claude Code and Codex in separate, named terminal sessions and give them different responsibilities. A practical starting point is one implementation task and one read-only review, with the same acceptance criteria and an explicit handoff of the diff and checks.",
    audience: "Developers who use both tools and want a repeatable implementation and review workflow.",
    image: "/screenshots/ai-control-session.webp",
    imageAlt: "A session opened by an AI in CLI Manager, shown in green in the sidebar",
    sections: [
      {
        id: "responsibilities",
        title: "Choose responsibilities before choosing a model",
        paragraphs: [
          "CLI Manager places different coding CLIs in the same project-oriented interface. Claude Code and Codex sessions both open in Chat, so you read and answer them the same way. It does not merge their conversations or make one provider's account work with another. Install and authenticate each tool separately, then confirm each can operate in the intended repository before relying on a combined workflow.",
          "Start with a division you can evaluate: one tool implements a bounded change and the other examines the resulting diff. You can swap those roles on the next task. This guide does not assume either model is always better at coding or review; results depend on the task, context and the versions you actually run.",
        ],
      },
      {
        id: "handoff",
        title: "A six-step implementation and review workflow",
        paragraphs: ["Use the same acceptance criteria throughout. If the request changes halfway through, update both sessions so the reviewer is not judging an obsolete task."],
        steps: [
          "Choose a small feature or bug fix and write the expected behavior, relevant files and verification command.",
          "Open the implementation session in its own worktree when other sessions are editing the repository.",
          "Ask the implementer to report its changed files, checks run, results and remaining uncertainties.",
          "Open the second tool in a named review session. Point it at the exact branch or worktree and ask it to read without editing.",
          "Send actionable review findings back to the implementation session, including the affected file, observed behavior and expected correction.",
          "Inspect the final diff yourself and rerun the checks affected by the corrections before integrating the branch.",
        ],
      },
      {
        id: "review-prompt",
        title: "Ask for evidence, not agreement",
        paragraphs: [
          "A useful review request is: “Read this diff against the task. Find incorrect behavior, missing cases and risks to existing callers. For each finding, identify the file and the condition that triggers it. Do not edit files.” Giving the second agent only the first agent's summary prevents it from checking what actually changed.",
          "When the reviewer disagrees, reproduce the reported case before accepting or rejecting it. Two agents agreeing is still not a test result. Keep the distinction between a proposed explanation, a reproduced defect and a verified fix in the handoff. This makes it easier to decide which findings deserve another implementation pass.",
        ],
      },
      {
        id: "boundaries",
        title: "What remains separate between the tools?",
        paragraphs: [
          "Each CLI keeps its own conversation and authentication behavior. Instructions typed into one session are not automatically a shared brief. Use a repository document or a concise handoff when both need the same context. Be deliberate about sensitive files and provider-specific data handling before giving either tool access.",
          "For automation, the AI Control API can open, read and drive visible sessions. It is on by default since v1.52.0 and reaches every session in the app, not only one designated review session, so read its scope and token rules first. You do not need that API to organize two terminals manually, inspect their output or review their changes.",
        ],
      },
    ],
    related: ["multiple-claude-code-sessions", "git-worktrees", "review-agent-diffs"],
    references: [
      { href: "/docs/ai-control-api", label: "AI Control API scope and setup" },
      { href: "/compare/cli-agents", label: "Organizing coding CLIs in CLI Manager" },
      { href: "/gallery", label: "Screenshots of sessions and review tools" },
    ],
  },
  {
    slug: "git-worktrees",
    title: "Use Git worktrees for parallel AI agents",
    description: "Separate agent changes with Git worktree workspaces in CLI Manager. Plan file ownership, configure each checkout and review branches before integration.",
    answer: "A Git worktree gives an agent a separate checkout and branch while sharing the repository's Git history. CLI Manager exposes worktrees as independent workspaces with their own sessions. This separates file edits, but does not isolate databases, ports, credentials or machine resources.",
    audience: "Developers running independent implementation tasks against the same Git repository.",
    image: "/screenshots/git-panel.webp",
    imageAlt: "CLI Manager Git panel for a project workspace",
    sections: [
      {
        id: "when",
        title: "When is a worktree useful?",
        paragraphs: [
          "Use separate worktrees when two agents need to change different parts of one repository at the same time, or when you want to inspect a branch while another session continues its implementation. Each checkout has its own working files, so a reviewer is less likely to see unrelated edits appearing during a review.",
          "A worktree does not guarantee a conflict-free merge. Agents can still change the same API, make incompatible assumptions or modify the same file on different branches. Start from an agreed base and define each task's boundary. For work that is tightly coupled, finish the dependency first instead of creating more branches.",
        ],
      },
      {
        id: "setup",
        title: "Prepare a workspace for each implementation task",
        paragraphs: ["CLI Manager can create Git worktrees from its UI and present each as a workspace. The repository still determines how to install dependencies, configure a development environment and run checks."],
        steps: [
          "Inspect the original repository's branch and uncommitted changes. Preserve existing work before deciding which commit should be the new task's base.",
          "Press + on the project, choose New Worktree, and give the branch a name that describes the intended change. For a worktree you made outside the app, right-click the project and choose Reload Worktrees.",
          "Open the new worktree workspace and verify the terminal's directory and branch before letting an agent edit.",
          "Follow the project's setup instructions for dependencies and local configuration. Do not assume ignored environment files exist in the new checkout.",
          "Run the smallest relevant baseline check, then give the agent a task with a clear ownership boundary.",
        ],
      },
      {
        id: "shared-resources",
        title: "What is still shared?",
        paragraphs: [
          "Separate folders do not create separate databases. If two development instances use the same database URL, both can modify the same records. Use the project's development environment and data policy. Similarly, a copied credential remains a real credential; a worktree is not a sandbox for running untrusted commands.",
          "Development servers also need distinct ports, and builds compete for the same CPU and memory. Name log files so you know which task produced them. When a check is queued or running, avoid editing its checkout halfway through; otherwise its result may describe a mixture of code versions rather than the final change.",
        ],
      },
      {
        id: "integrate",
        title: "Review and integrate one branch at a time",
        paragraphs: [
          "Ask the agent for the changed files, verification results and anything it could not check. Read the branch diff against its intended base and review any changes outside the original scope. A successful check in one worktree does not establish that the combined branches will work together.",
          "Integrate in dependency order, resolve conflicts by checking the intended behavior, and rerun checks that cover the combined change. Remove a worktree only after its useful changes are preserved and its sessions and servers are no longer needed. Deleting a worktree row in CLI Manager also ends its terminals on this Mac, and removes the folder only when the app can confirm it is that worktree. Deleting a directory by hand is not a substitute for checking its state.",
        ],
      },
    ],
    related: ["multiple-claude-code-sessions", "claude-code-and-codex", "review-agent-diffs"],
    references: [
      { href: "https://git-scm.com/docs/git-worktree", label: "Git worktree reference" },
      { href: "/gallery", label: "Worktree and Git panel screenshots" },
      { href: "/docs/how-it-runs", label: "Coordinating work across an agent team" },
    ],
  },
  {
    slug: "review-agent-diffs",
    title: "Review AI-generated code with diff comments",
    description: "Review an agent's actual code changes in CLI Manager, send comments with file and line context, and verify the corrected result before merging.",
    answer: "Inspect the actual diff, describe each problem with its file and trigger, and send focused comments back to the agent. CLI Manager's in-app diff review can send line comments to its terminal. Review the next diff and relevant checks before treating the feedback as resolved.",
    audience: "Developers who want a repeatable review loop for code written by an agent.",
    image: "/screenshots/diff-review.webp",
    imageAlt: "CLI Manager in-app diff review with code and line-comment controls",
    sections: [
      {
        id: "scope",
        title: "Start by checking what changed",
        paragraphs: [
          "Read the task and acceptance criteria before looking at the agent's summary. Then inspect the actual changed files. Look for unrelated edits, generated files, configuration changes and credentials that do not belong in the patch. A concise agent report is a useful index, but it should not replace examining the code.",
          "Check that you are reviewing the intended workspace and branch. If several sessions work on the same checkout, uncommitted changes may belong to more than one task. Pause conflicting edits or review an isolated worktree so a comment refers to a stable version of the code.",
        ],
      },
      {
        id: "comments",
        title: "Write comments an agent can act on",
        paragraphs: ["Press Review Diff in the header, click the lines you mean and write your comment. Send goes straight to the agent with the file and line numbers. If it cannot be sent, your text stays in the window with the reason."],
        steps: [
          "Identify the behavior that is wrong or uncertain, rather than starting with a preference about how the code should look.",
          "Describe the input or user action that triggers the issue, and what the expected result should be.",
          "Attach the comment to the relevant line and include nearby context when the problem spans several files.",
          "Ask for a focused correction and the verification that would show it worked. Keep unrelated improvements out of that request.",
          "Check that the right session is selected above the Send button, send the comment, and read the response before beginning another review pass.",
        ],
      },
      {
        id: "example",
        title: "A concrete review comment",
        paragraphs: [
          "Instead of “fix validation”, write: “Submitting a display name containing only spaces reaches the save request. Trim before validating, show the existing required-field message, and add a case for whitespace-only input to the form test.” This gives the agent an observable failure, a desired outcome and a way to verify the correction.",
          "For a suspected defect, say what is still uncertain. Ask the agent to reproduce the case or explain the caller contract before changing code. This avoids converting every reviewer guess into another patch. If you cannot reproduce a finding, record that fact instead of silently treating it as resolved.",
        ],
      },
      {
        id: "verify",
        title: "Close the review loop with evidence",
        paragraphs: [
          "After the agent responds, read the updated diff. A changed line may fix the reported case while breaking another caller. Run the checks that cover the modified behavior and inspect the relevant screen or API response when a passing unit test does not demonstrate the user-facing result.",
          "Keep verification precise: record the command, the scope and the result. “Tests passed” is incomplete if only one test file ran; that may be the right scope, but it should be clear. Distinguish checks the agent ran from checks you repeated yourself.",
          "Before integration, confirm that the remaining changes still match the task and that required approvals are in place. Sending a review comment does not merge a branch or approve a deployment. The final decision belongs to the repository's normal review and release workflow.",
        ],
      },
    ],
    related: ["claude-code-and-codex", "git-worktrees", "getting-started-macos"],
    references: [
      { href: "/gallery", label: "Diff review screenshots" },
      { href: "/docs", label: "CLI Manager workflow documentation" },
      { href: "/compare/cli-agents", label: "Review features alongside terminal sessions" },
    ],
  },
  {
    slug: "session-status-and-recovery",
    title: "Understand session status and recover safely",
    description: "Distinguish a busy coding agent, a permission prompt and an exited terminal. Learn the documented session states and AI Control API access boundaries.",
    answer: "Read the terminal before restarting or sending another prompt. CLI Manager distinguishes starting, busy, idle and exited sessions, with a separate awaiting-input signal. An idle session is not proof of a successful task, and a permission question needs a deliberate answer.",
    audience: "Developers diagnosing a quiet session, a blocked prompt or automation that cannot send input.",
    image: "/screenshots/ai-control-session.webp",
    imageAlt: "A session opened by an AI in CLI Manager, with its terminal output",
    sections: [
      {
        id: "dots",
        title: "What do the dots in the sidebar mean?",
        paragraphs: ["CLI Manager reads each agent's screen and shows a dot on its session. There is nothing to set up. You can turn the dots off in Settings › Sidebar › Show Session Status."],
        bullets: [
          "Blue: the agent is working.",
          "Yellow: it is waiting for you. Point at the dot to see the question.",
          "Green: it finished while you were away, and you have not looked yet.",
          "Red: the last turn of a Claude Code session ended with an error.",
        ],
      },
      {
        id: "states",
        title: "What do the documented session states mean?",
        paragraphs: ["For scripts and agents, the AI Control API describes activity using four states. Use them to decide where to look next, rather than as a completion certificate for the underlying task."],
        bullets: [
          "starting: the session exists, but its terminal has not started yet, or a session on another machine is not connected yet.",
          "busy: recent output, an on-screen interruption cue or an agent hook indicates activity.",
          "idle: none of the documented busy conditions are present. Read the output to learn whether the task finished, failed or stopped for another reason.",
          "exited: the terminal process is gone. Check the recorded output before deciding whether to open another session.",
        ],
      },
      {
        id: "questions",
        title: "A permission question is not an ordinary text prompt",
        paragraphs: [
          "The separate awaitingInput signal can identify a permission request, folder-trust dialog or confirmation menu. Read the options on screen, answer them on the card in Chat, or find them all in Work (⌘4, Preview). Pressing Enter selects the highlighted option, which might be “No, exit”; sending the next coding instruction is not an appropriate answer to that menu.",
          "The API normally refuses text input while a question is showing. Treat that refusal as information to inspect, not a reason to repeatedly resend the same text. Only authorize an action when it matches the task and access you intend to grant. CAPTCHA and security verification must be completed by a person, not decoded or submitted automatically.",
        ],
      },
      {
        id: "diagnose",
        title: "Use a short recovery checklist",
        paragraphs: ["Before restarting an agent, preserve the useful context and determine whether the problem is the CLI, its process or a connection to another machine."],
        steps: [
          "Read the latest terminal output and note the last completed action, any error and any question waiting for an answer.",
          "Check the workspace and branch. Do not retry a write operation until you know whether the first attempt changed files.",
          "If the process exited, inspect its final output and preserve the task context in a memo before opening a replacement session.",
          "If a remote host disconnected, follow the Remote hosts guide for the connection mode and app version you use. A lost connection and a stopped remote process are different events.",
          "After recovery, verify the affected files or operation. Reopening a terminal alone does not prove that the interrupted task succeeded.",
        ],
      },
      {
        id: "api-access",
        title: "Know what the AI Control API allows",
        paragraphs: [
          "The Control API is on by default since v1.52.0 and token-protected; you can switch it off. While it is on, it can reach sessions you opened yourself as well as sessions opened through the API. Its AI-controlled mark shows interaction; it is not a per-session permission boundary. Do not share the token in screenshots, issues or task logs.",
          "Releasing a session removes its AI mark and stops an active wait, but a later API call can mark the session again. To end API access altogether, switch it off in Settings → Agents. Use the full API guide when setting up automation so you understand the difference between releasing a session, closing its terminal and disabling access.",
        ],
      },
    ],
    related: ["multiple-claude-code-sessions", "getting-started-macos", "review-agent-diffs"],
    references: [
      { href: "/docs/ai-control-api#states", label: "Session state definitions" },
      { href: "/docs/ai-control-api", label: "AI Control API errors and access rules" },
      { href: "/docs/remote-hosts", label: "Remote host connection recovery" },
    ],
  },
]
