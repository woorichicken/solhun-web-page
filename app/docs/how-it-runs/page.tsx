import type { Metadata } from "next"
import Link from "next/link"
import type React from "react"
import { PageWrapper } from "../../../components/page-wrapper"
import { SectionCopyButton } from "../ai-control-api/copy-buttons"
import { DocsMobileToc, DocsSidebar, type DocsNavGroup } from "../ai-control-api/docs-sidebar"
import { GuideLoopDiagram, LeadStartDiagram, WhoDoesWhatDiagram } from "./diagrams"

// 이 페이지는 제품 기능 설명이 아니라 「한 사람이 CLI Manager 로 에이전트 팀을 돌리는 예시 설정」이다.
// 정본은 그 사람의 본부 폴더(README · roles/team-lead.md · flows/README.md · bin/team-lead.mjs)와 housekeeping-round 스킬이다.
// 개인 정보(이름 · 고객사 · 경로 · 세션 id · 배치 이름)는 넣지 않는다 — 폴더 트리는 손으로 쓴 틀이다(ls 를 옮기지 않는다).
// 기준: 2026-11-30. 팀장 가이드(flows/팀장/)와 런처 ⑤ 는 승인 대기 중이라 「Planned」 로 표시한다 — 적용되면 표시를 뗀다.

export const metadata: Metadata = {
  title: "How a team of agents runs",
  description:
    "An example setup: one person, a chief session, a lead session per domain and work sessions, all in CLI Manager terminals. The folder they share, how a lead starts, and how lead guides are kept up to date.",
  alternates: { canonical: "/docs/how-it-runs" },
}

const NAV_GROUPS: DocsNavGroup[] = [
  {
    label: "The setup",
    items: [
      { id: "overview", label: "What this is" },
      { id: "roles", label: "Who does what" },
      { id: "folder", label: "The HQ folder" },
      { id: "batches", label: "Batch folders" },
    ],
  },
  {
    label: "Leads",
    items: [
      { id: "lead-start", label: "How a lead starts" },
      { id: "lead-guides", label: "Lead guides" },
      { id: "where", label: "Where each note lives" },
    ],
  },
  {
    label: "Keeping it tidy",
    items: [
      { id: "round", label: "Housekeeping round" },
      { id: "rules", label: "Rules that keep it safe" },
      { id: "build", label: "Build your own" },
    ],
  },
]

const HQ_TREE = `chief/
├── README.md          read order for a new chief session
├── GUIDE.md           when to read what, and what to run
├── NOW.md             generated snapshot of what is running (not committed)
├── MEMORY.md          decisions and lessons — one dated line each
├── me/                how I work and what I prefer (only lines I confirmed)
├── roles/
│   ├── chief.md       rules only the chief follows
│   └── team-lead.md   rules every lead follows — limits, permissions, reports
├── projects/
│   ├── README.md      address table: project → local path → repo → read first
│   └── <project>.md   my intent: goals, decisions, feedback, where requests come from
├── flows/
│   ├── README.md      card template and how to add a card
│   ├── <flow>.md      shared flow cards — used by more than one role
│   └── 팀장/           one guide per lead ("팀장" = team lead) · planned
├── decisions/         YYYY-MM.md — what I decided, with the source
├── feedback/          feedback patterns by topic
├── work/              YYYY-MM.md — what got done
├── log/               the chief's daily journal
├── retro/             YYYY-Www.md — weekly retrospective across batches
└── bin/               small Node scripts that draft lines for the chief to confirm`

const BATCH_TREE = `batches/<task>-MMDD/
├── notes.md      first line is the status line the chief collects
├── briefs/       instructions sent to leads and work sessions
└── reports/      one report card per work session`

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} data-copy-root="" className="flex flex-col gap-4 scroll-mt-24">
      <div className="flex items-start justify-between gap-3">
        <h2 id={`${id}-heading`} className="text-[#37322F] text-2xl sm:text-3xl font-semibold font-sans tracking-tight">
          {title}
        </h2>
        <SectionCopyButton title={title} />
      </div>
      {children}
    </section>
  )
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[#605A57] text-base leading-7 font-sans">{children}</p>
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="px-1.5 py-0.5 rounded bg-[#F0EEEC] text-[#37322F] text-[0.9em] font-mono">{children}</code>
}

function Tree({ children }: { children: string }) {
  return (
    <pre className="w-full overflow-x-auto rounded-lg bg-[#1C1B1F] text-[#E7E5E4] text-[13px] leading-6 p-4 font-mono">
      <code>{children}</code>
    </pre>
  )
}

function Planned() {
  return (
    <span className="ml-1 px-2 py-0.5 rounded-full border border-dashed border-[rgba(55,50,47,0.35)] text-[#605A57] text-xs font-sans align-middle">
      Planned
    </span>
  )
}

function Bullets({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc pl-6 flex flex-col gap-2 text-[#605A57] text-base leading-7 font-sans">{children}</ul>
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-[rgba(55,50,47,0.12)]">
      <table className="w-full text-sm font-sans">
        <thead className="bg-[#F5F5F4] text-left text-[#37322F]">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="px-4 py-2.5 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[#605A57]">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-[rgba(55,50,47,0.08)] align-top">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2.5 leading-6">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ApiLink({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <Link href={`/docs/ai-control-api#${id}`} className="underline underline-offset-2 text-[#37322F]">
      {children}
    </Link>
  )
}

export default function HowItRunsPage() {
  return (
    <PageWrapper>
      <div className="w-full max-w-[1060px] mx-auto px-4 md:px-8 pb-20 grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <DocsSidebar groups={NAV_GROUPS} />

        <article className="min-w-0 flex flex-col gap-12">
          <header className="pt-8 pb-8 border-b border-[rgba(55,50,47,0.12)] flex flex-col gap-4">
            <Link href="/docs" className="text-[#605A57] hover:text-[#37322F] text-sm font-sans w-fit">
              ← Docs
            </Link>
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#37322F]">How a team of agents runs</h1>
            <p className="text-lg text-[#605A57] font-sans leading-8 max-w-2xl">
              One person, one chief session, a lead session per domain and the work sessions they open — all in CLI Manager
              terminals you can watch. This is an example setup, not a built-in feature: a folder of Markdown files, a few
              small scripts and the AI Control API.
            </p>
            <DocsMobileToc groups={NAV_GROUPS} />
          </header>

          <Section id="overview" title="What this is">
            <P>
              The app gives you the parts: sessions an agent can open and read, <ApiLink id="orchestrators">master sessions</ApiLink>,{" "}
              <ApiLink id="related">related sessions</ApiLink>, an <ApiLink id="inbox">inbox</ApiLink> for things only a human
              can do, and <ApiLink id="checklists">checklists</ApiLink>. How you arrange agents on top of them is up to you.
              Below is one arrangement that runs every day, with the personal details left out.
            </P>
            <P>
              Two ideas carry it. Everything an agent should remember lives in files, so a new or compacted session can read
              its way back in. And nothing leaves the machine — no message, merge or post — until the person says yes.
            </P>
          </Section>

          <Section id="roles" title="Who does what">
            <WhoDoesWhatDiagram />
            <Table
              head={["Role", "Does", "Does not"]}
              rows={[
                ["You", "Ask for things, answer decisions in one place", "Watch every terminal"],
                [
                  "Chief",
                  "Reads the HQ folder, splits a request into batches, opens leads, collects report cards and decisions",
                  "Send anything outside without your yes",
                ],
                [
                  "Lead",
                  "Owns one domain: splits work, opens work sessions, judges their report cards, asks the chief",
                  "Ask you directly, unless the brief says so — questions go through the chief",
                ],
                ["Work session", "Does one piece of work and writes a report card", "Open other sessions beyond its limit"],
              ]}
            />
          </Section>

          <Section id="folder" title="The HQ folder">
            <P>
              The chief&apos;s home. It outlives every session: a new chief starts by reading <Code>README.md</Code> in the
              order it gives. Each kind of note has exactly one place, and the scripts in <Code>bin/</Code> only draft lines
              (marked as drafts) for the chief to confirm.
            </P>
            <Tree>{HQ_TREE}</Tree>
          </Section>

          <Section id="batches" title="Batch folders">
            <P>
              Each piece of work gets its own folder outside HQ. The first line of <Code>notes.md</Code> is always the current
              status, so the chief can list every running batch by reading one line each.
            </P>
            <Tree>{BATCH_TREE}</Tree>
          </Section>

          <Section id="lead-start" title="How a lead starts">
            <LeadStartDiagram />
            <Bullets>
              <li>
                A launcher script opens the lead session. Its first prompt lists file paths only; the lead opens and reads
                each file itself, so the prompt stays short and the files stay the single source.
              </li>
              <li>
                Order matters: the role card (rules every lead follows), the batch&apos;s common rules, the project page (what
                the person wants), the brief for this batch, then the lead&apos;s own guide.
              </li>
              <li>
                A lead that has been running for days was not opened by the launcher. When its guide changes, the chief sends
                it one line with the path, after the person confirms.
              </li>
            </Bullets>
          </Section>

          <Section id="lead-guides" title="Lead guides">
            <P>
              Leads keep doing the same things — a content lead takes a piece from agreement to production to review to a
              scheduled post. Writing that down once, per lead, means a new session does not rediscover it.
              <Planned />
            </P>
            <GuideLoopDiagram />
            <Table
              head={["", "Shared flow card", "Lead guide"]}
              rows={[
                ["Lives in", <Code key="a">flows/&lt;flow&gt;.md</Code>, <Code key="b">flows/팀장/&lt;lead&gt;.md</Code>],
                ["Holds", "A flow more than one role runs", "Flows only this lead runs, its judgment rules, pitfalls"],
                ["Fields", "When · what the person says · steps · who · end result · pitfalls · source", "Same fields per flow, plus links to the shared cards"],
                ["Fixed by", "Whoever runs it adds a pitfall line", "The lead adds a pitfall line; new flows go through the chief"],
              ]}
            />
            <Bullets>
              <li>
                Guides are drafted from records only — which skills the lead called, which batches it took, what its report
                cards say. The lead is never interviewed, and message bodies are not copied.
              </li>
              <li>
                If a flow title shows up in two guides, the next round flags it and the flow moves to a shared card. One flow
                never lives in two places.
              </li>
              <li>A guide is named after the lead, not the project — one lead often covers several projects.</li>
            </Bullets>
          </Section>

          <Section id="where" title="Where each note lives">
            <Table
              head={["Note", "Holds", "Per"]}
              rows={[
                [<Code key="1">roles/team-lead.md</Code>, "Rules for every lead: permissions, limits, report format", "all leads"],
                [<Code key="2">projects/&lt;project&gt;.md</Code>, "The person's intent: goals, decisions, feedback — what and why", "project"],
                [<Code key="3">flows/&lt;flow&gt;.md</Code>, "A flow several roles share", "flow"],
                [<Code key="4">flows/팀장/&lt;lead&gt;.md</Code>, "How this lead works in its domain — how", "lead"],
                ["Repo CLAUDE.md · skills", "How to work in that repo · the steps of a procedure", "linked, never copied"],
              ]}
            />
          </Section>

          <Section id="round" title="Housekeeping round">
            <P>
              The chief runs one round that looks at everything and acts on nothing until you approve — by hand today, and
              meant to sit in its morning routine. It ends in a single page with the decisions to make.
            </P>
            <Table
              head={["Step", "Looks at", "Ends with"]}
              rows={[
                ["① Repos", "Local git repos vs. the address table", "Proposals: add a project page, mark for archive"],
                ["② Resources", "Swap, disk, idle sessions (read-only)", "Numbers and candidates"],
                ["③ To-dos", "New requests in Slack, chat and mail (read-only)", "One draft per lead — not sent"],
                ["⑤ Lead review", "Each lead's records", "A retro and a guide draft per lead"],
                ["④ One page", "All of the above", "The decisions, by id — runs last so lead drafts are on it"],
              ]}
            />
            <P>
              You answer with ids (approve this, skip that). Approvals are written down, so a skipped item comes back next round
              with a count instead of disappearing.
            </P>
          </Section>

          <Section id="rules" title="Rules that keep it safe">
            <Bullets>
              <li>Messages to people, merges to main, deploys and posts wait for the person&apos;s yes.</li>
              <li>Reading is free; writing to HQ goes through the chief, and drafts are marked as drafts until confirmed.</li>
              <li>Agents never type CAPTCHA answers — they stop and hand the browser to the person (the inbox).</li>
              <li>Commits name their paths; nobody stages everything in a shared checkout.</li>
            </Bullets>
          </Section>

          <Section id="build" title="Build your own">
            <Bullets>
              <li>
                Turn on the <ApiLink id="enable">AI Control API</ApiLink> and install the{" "}
                <ApiLink id="skill">climanager-session skill</ApiLink>.
              </li>
              <li>Start with one folder, one role card and one project page. Add leads when one session cannot hold the work.</li>
              <li>
                Use <ApiLink id="session-folders">session folders</ApiLink> to keep a lead&apos;s work sessions together, and{" "}
                <ApiLink id="autocron">Autocron</ApiLink> only after a flow has been run by hand and found good.
              </li>
            </Bullets>
          </Section>
        </article>
      </div>
    </PageWrapper>
  )
}
