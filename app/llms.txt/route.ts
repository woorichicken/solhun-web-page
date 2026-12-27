import { SITE_URL } from "@/lib/site"
import { getRecentReleases } from "@/lib/recent-releases"
import { guides } from "@/lib/guides"

// 예전엔 public/llms.txt 정적 파일이었는데 링크가 https://solhun.com 으로 박혀 있었다.
// 도메인 이전 시 같이 바뀌도록 SITE_URL 로 만들어 내보낸다.
// 최근 릴리즈는 changelog DB 에서 읽으므로 홈과 같이 한 시간마다 다시 만든다.
export const revalidate = 3600

export async function GET() {
  const recent = (await getRecentReleases()).map(
    (release) => `- ${release.version} — ${release.title}: ${release.summary}`,
  ).join("\n")

  const body = `# CLI Manager (Solhun)

> Run Claude Code, Codex and Antigravity side by side from a single macOS desktop dashboard.

A desktop application for macOS that centralizes management of multiple CLI agents. Switch between Claude Code, Codex and Antigravity, organize projects in one workspace, rename agents to define their roles, and instantly switch between VS Code, Cursor, and other editors. Local terminal sessions run on your Mac; optional remote hosts run sessions over SSH. The CLI tools you launch may send prompts and code to their AI providers.

## Core Features

- [Agent Management](${SITE_URL}): Manage Claude Code, Codex and Antigravity in a unified dashboard
- [Project Organization](${SITE_URL}): Organize all projects in one centralized workspace
- [Agent Customization](${SITE_URL}): Rename CLI agents to define their specific roles and purposes
- [Editor Switching](${SITE_URL}): Switch instantly between VS Code, Cursor, and other code editors
- [AI Control API](${SITE_URL}/docs/ai-control-api): Let an AI open and drive terminal sessions you can watch and take over (MCP and REST, local-only, token-protected)
- [Agent Hooks & Usage Limits](${SITE_URL}/changelog): Session status from official Claude Code / Codex hooks, with usage-limit meters
- [Diff Review](${SITE_URL}/gallery): Review agent changes in-app and send line comments back to the agent
- [Git Worktrees](${SITE_URL}/gallery): Each worktree becomes its own workspace with its own sessions
- [Session Memo](${SITE_URL}/gallery): A memo pad per session (Cmd+J)

## Recent Releases

${recent}

## Documentation

- [Getting Started](${SITE_URL}/docs): Installation guide and initial setup instructions
- [AI Control API guide](${SITE_URL}/docs/ai-control-api): Setup, everyday calls, sending input, related sessions, inbox, notices, text hooks, checklists, bots, Autocron, loops, the Browser tab, plugins, remote hosts, settings, safety rules and a full MCP and REST reference
- [Bots](${SITE_URL}/docs/bots): Create a bot, edit its memory and wake it by message, schedule or webhook
- [Your Macs](${SITE_URL}/docs/your-macs): Connect Macs, share work in a group and start remote sessions
- [How a team of agents runs](${SITE_URL}/docs/how-it-runs): Example setup with a chief session, a lead per domain and their work sessions
- [Writing a plugin](${SITE_URL}/docs/plugins): Add a panel or an @ menu group with a folder — manifest, server JSON lines, sandboxed panel, installing (also by an agent, with your approval)
- [Remote hosts](${SITE_URL}/docs/remote-hosts): Run sessions on a server or on another Mac of yours over ssh, with a Claude account per host

## Workflow Guides

- [Workflow guides](${SITE_URL}/guides): Choose a practical guide by the task you want to complete
${guides.map((guide) => `- [${guide.title}](${SITE_URL}/guides/${guide.slug}): ${guide.description}`).join("\n")}

## Comparisons

- [CLI Manager vs plain CLI agents in terminal windows](${SITE_URL}/compare/cli-agents): Why run Claude Code, Codex and Antigravity in one sidebar with hook-based status, diff review, worktrees and the AI Control API
- [CLI Manager vs Antigravity and Cursor](${SITE_URL}/compare/antigravity-cursor): How CLI Manager compares with the Antigravity and Cursor editors, without tool lock-in

## Resources

- [Gallery](${SITE_URL}/gallery): Screenshots and visual demonstrations of the application
- [Changelog](${SITE_URL}/changelog): Version history and feature updates
- [FAQ](${SITE_URL}/#faq): Frequently asked questions about CLI agent management
- [Privacy Policy](${SITE_URL}/privacy): How solhun.com and CLI Manager handle personal data and analytics
- [Terms of Service](${SITE_URL}/terms): Terms for using solhun.com and the CLI Manager application

## Technical Details

- Platform: macOS Desktop Application; Windows and Linux release dates are not promised
- Supported CLI Tools: Claude Code, Codex, Antigravity, and custom CLI tools
- Data Privacy: Agent traffic follows each CLI provider’s settings and policies; the website uses analytics
- Security: Apple notarized application
- Price: Free and open source (MIT license)
`

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
