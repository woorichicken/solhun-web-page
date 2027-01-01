"use client"

import { Check } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { PageWrapper } from "../../../components/page-wrapper"
import { UnifiedEcosystemAnimation } from "../../../components/unified-ecosystem-animation"

const comparisonData = [
  { feature: "Agent workflow", comp: "Do you prefer editor-integrated agents or terminal sessions?", solhun: "Claude Code, Codex, Antigravity CLI (Preview), OpenCode (Preview) and any other CLI" },
  { feature: "Project navigation", comp: "Can you find every active project and session quickly?", solhun: "Project folders and named sessions in one sidebar" },
  { feature: "Parallel changes", comp: "How will you isolate branches and working directories?", solhun: "Git worktrees with separate workspaces and sessions" },
  { feature: "Review", comp: "Where will you read diffs and send corrections?", solhun: "In-app diff review with comments sent to the agent" },
  { feature: "Agent status", comp: "How will you notice an agent waiting for input?", solhun: "A status dot for Claude Code, Codex, Antigravity and OpenCode" },
  { feature: "Editor choice", comp: "Which editor do you want to use for manual changes?", solhun: "Open projects in your configured external editor" },
  { feature: "Questions", comp: "Where do you answer when several agents ask at once?", solhun: "Work lists the questions in one place (Preview)" },
  { feature: "Away from the Mac", comp: "Can you answer an agent when you are not at your desk?", solhun: "Phone access over Tailscale, off until you turn it on" },
  { feature: "Scheduled work", comp: "How do you start an agent at a set time?", solhun: "Autocron jobs that run in sessions you can open" },
]

export default function AntigravityCursorComparison() {
  return (
    <PageWrapper>
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 font-sans text-[#49423D]">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 tracking-tight"
          >
            CLI Manager, <span className="text-[#37322F]">Antigravity</span> and <span className="text-[#37322F]">Cursor</span>: choosing a workflow
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-sm sm:text-lg text-[#49423D]/80 max-w-2xl mx-auto"
          >
            Choose around how you write code, run agents and review their changes.
            CLI Manager organizes terminal sessions and can be used alongside your editor.
            It does not replace the editor or the underlying agent account.
          </motion.p>
        </div>

        {/* Comparison Table - Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="hidden md:block bg-white rounded-2xl shadow-sm border border-[#E6E4E2] overflow-hidden mb-12"
        >
          <table className="w-full">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E6E4E2]">
                <th className="p-4 text-left text-sm font-semibold text-[#49423D]/60">Feature</th>
                <th className="p-4 text-center text-sm font-semibold">Check in your editor</th>
                <th className="p-4 text-center text-sm font-bold text-[#37322F]">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 rounded-md overflow-hidden border border-[rgba(55,50,47,0.08)]">
                      <img src="/solhun-icon.png" alt="CLI Manager" width={20} height={20} className="w-full h-full object-cover" />
                    </div>
                    CLI Manager
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, i) => (
                <tr key={i} className={i !== comparisonData.length - 1 ? "border-b border-[#E6E4E2]" : ""}>
                  <td className="p-4 text-sm font-medium text-[#49423D] bg-[#FAFAF9]">{row.feature}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-[#49423D]/70">
                      <span>{row.comp}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center bg-green-50/30">
                    <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#37322F]">
                      <Check className="w-4 h-4 text-green-600" />
                      <span>{row.solhun}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Comparison Cards - Mobile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:hidden space-y-3 mb-8"
        >
          {comparisonData.map((row, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#E6E4E2] overflow-hidden">
              <div className="bg-[#FAFAF9] px-4 py-2 border-b border-[#E6E4E2]">
                <span className="text-xs font-semibold text-[#49423D]">{row.feature}</span>
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs text-[#49423D]/50">Check in your editor</span>
                  <div className="max-w-[65%] text-right text-xs leading-5 text-[#49423D]/70">
                    <span>{row.comp}</span>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4 bg-green-50/50 -mx-3 px-3 py-1.5 rounded">
                  <span className="text-xs text-[#49423D]/50">CLI Manager</span>
                  <div className="max-w-[65%] flex items-start gap-1.5 text-xs leading-5 font-medium text-[#37322F]">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-green-600" />
                    <span>{row.solhun}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <p className="mb-8 text-sm leading-6 text-[#605A57]">
          Reviewed December 30, 2026. This is a workflow checklist, not a benchmark or an exhaustive feature matrix.
          Agent availability, plans and editor capabilities can change. CLI Manager does not include paid model access.
        </p>

        {/* Animation */}
        <UnifiedEcosystemAnimation />

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-10"
        >
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E6E4E2]">
            <h3 className="text-base sm:text-lg font-semibold mb-2 text-[#37322F]">When CLI Manager fits</h3>
            <p className="text-sm text-[#49423D]/80 leading-relaxed">
              Use CLI Manager when you want several terminal agents, named sessions and worktrees in one macOS workspace. Keep using your preferred editor for manual changes.
            </p>
          </div>
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E6E4E2]">
            <h3 className="text-base sm:text-lg font-semibold mb-2 text-[#37322F]">When to keep your existing workflow</h3>
            <p className="text-sm text-[#49423D]/80 leading-relaxed">
              If one editor already covers your coding and review workflow, another workspace may add little value. Compare the capabilities of the version you use; this checklist does not claim that an editor lacks a feature.
            </p>
          </div>
        </motion.div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white bg-[#37322F] hover:bg-black rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
          >
            Get Started with CLI Manager
          </Link>
        </div>
      </div>
    </PageWrapper>
  )
}
