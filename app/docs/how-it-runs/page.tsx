import type { Metadata } from "next"
import { HowItRunsView } from "./view"

// 이 페이지는 제품 기능 설명이 아니라 「한 사람이 CLI Manager 로 에이전트 팀을 돌리는 예시 설정」이다.
// 정본은 그 사람의 본부 폴더(README · roles/team-lead.md · flows/README.md · bin/team-lead.mjs)와 housekeeping-round 스킬이다.
// 글은 content.ts(영어 · 한국어), 화면은 view.tsx(언어 전환 · 그림 점 → 아래 설명 · 메모 · 복사), 그림은 diagrams.tsx.
// 기준: 2026-12-01. 팀장 가이드(flows/팀장/)와 런처 ⑤(--guide)가 본부에 들어가 「Planned/예정」 표시를 뗐다.

export const metadata: Metadata = {
  title: "How a team of agents runs",
  description:
    "An example setup: one person, a chief session, a lead session per domain and work sessions, all in CLI Manager terminals. The folder they share, how a lead starts, and how lead guides are kept up to date. In English and Korean.",
  alternates: { canonical: "/docs/how-it-runs" },
}

export default function HowItRunsPage() {
  return <HowItRunsView />
}
