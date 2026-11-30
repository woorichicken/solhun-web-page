import type { Metadata } from "next"
import { PluginsView } from "./view"

// 플러그인 작성 가이드. 정본은 CLI Manager 저장소의 docs/architecture/plugins.md(계약) · docs/decisions/0016(신뢰 모델) ·
// tests/fixtures/plugins/hello-todos(예제)다. 글은 content.ts(영어 · 한국어), 화면은 view.tsx, 그림은 diagram.tsx, 예제 코드는 code.ts.
// 기준: 앱 1.40.0(2026-11-30).
export const metadata: Metadata = {
  title: "Writing a plugin",
  description:
    "Add a panel or an @ menu group to CLI Manager with a folder: the manifest, the server's JSON lines, the sandboxed panel, installing from a folder or GitHub, and a minimal example. In English and Korean.",
  alternates: { canonical: "/docs/plugins" },
}

export default function PluginsPage() {
  return <PluginsView />
}
