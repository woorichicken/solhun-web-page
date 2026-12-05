import type { Metadata } from "next"
import { RemoteHostsView } from "./view"

// 원격 호스트 가이드. 정본은 CLI Manager 저장소의 docs/decisions/0021(호스트 목록·Check·Claude 계정) · 0018(ssh + tmux 원격 세션) ·
// docs/architecture/control-api.md 「Remote hosts」 · README 「Remote Hosts」다. 글은 content.ts(영어 · 한국어), 화면은 view.tsx.
// 기준: 앱 1.45.0(2026-12-04). 정본에 없는 동작은 쓰지 않는다.
export const metadata: Metadata = {
  title: "Remote hosts",
  description:
    "Run agent sessions on another machine over ssh, kept alive in tmux: add a host, Check it, choose a Claude account with a setup token, open a session and know what happens when the connection drops. In English and Korean.",
  alternates: { canonical: "/docs/remote-hosts" },
}

export default function RemoteHostsPage() {
  return <RemoteHostsView />
}
