"use client"

// 「How a team of agents runs」 화면 — 언어 전환(영어 · 한국어), 그림 점 → 아래 설명 열기, 메모 · 복사.
// 메모는 방문자 브라우저(localStorage)에만 남는다 — 서버로 안 보낸다. 저장소가 막혀도(시크릿 창) 화면은 그대로 돈다.
// 메모 · 복사 · 드래그 피드백(drag-feedback.tsx)은 피드백 버튼이 켜진 브라우저(관리자)에만 보인다 — 사람 지시 2026-11-30. 판정은 FeedbackGate 와 같은 관문(lib/use-feedback-unlocked).
import Link from "next/link"
import type React from "react"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Check, Copy, NotebookPen } from "lucide-react"
import { PageWrapper } from "../../../components/page-wrapper"
import { useFeedbackUnlocked } from "@/lib/use-feedback-unlocked"
import { COPY_IGNORE_ATTR, sectionToMarkdown } from "../ai-control-api/copy-buttons"
import { DocsMobileToc, DocsSidebar } from "../ai-control-api/docs-sidebar"
import { CONTENT, LANGS, type Content, type Lang, type Point, type Table as TableData } from "./content"
import { GuideLoopDiagram, LeadStartDiagram, WhoDoesWhatDiagram } from "./diagrams"
import { DragFeedback, FEEDBACK_ROOT_ATTR, FeedbackList, feedbackMarkdown, type FeedbackItem } from "./drag-feedback"

const LANG_KEY = "how-it-runs:lang"
const MEMO_KEY = "how-it-runs:memos"
const FEEDBACK_KEY = "how-it-runs:feedback"
const COPIED_MS = 1600
const POINT_PREFIX = "p-"
const LANG_NAMES: Record<Lang, string> = { en: "EN", ko: "한국어" }
// 언어를 바꿀 때 읽던 자리를 잡는 표지 — 절·점의 id 는 두 언어가 같다(fb-1201 576babb0). 글 덩어리 순서는 언어마다 달라질 수 있어 쓰지 않는다
const READING_MARKS = "article [id]"

// ───────── 저장소 — 실패해도 조용히(시크릿 창 · 막힌 저장소) ─────────

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStore(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* 저장 못 해도 화면은 그대로 */
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 클립보드 권한이 없는 곳 — 숨긴 입력칸으로 한 번 더
    try {
      const area = document.createElement("textarea")
      area.value = text
      area.style.position = "fixed"
      area.style.opacity = "0"
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand("copy")
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}

function useCopied(): [boolean, (text: string) => Promise<void>] {
  const [copied, setCopied] = useState(false)
  const run = useCallback(async (text: string) => {
    if (await copyText(text)) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), COPIED_MS)
    }
  }, [])
  return [copied, run]
}

// ───────── 작은 조각 ─────────

const SMALL_BUTTON =
  "shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-2 py-1 text-xs font-medium font-sans text-[#605A57] hover:text-[#37322F] hover:border-[rgba(55,50,47,0.3)] transition-colors"

function Code({ children }: { children: React.ReactNode }) {
  return <code className="px-1.5 py-0.5 rounded bg-[#F0EEEC] text-[#37322F] text-[0.9em] font-mono">{children}</code>
}

/** `코드` → 코드 모양, [글](api:절) → AI Control API 문서 링크 */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\(api:[a-z-]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`")) return <Code key={i}>{part.slice(1, -1)}</Code>
        const link = part.match(/^\[([^\]]+)\]\(api:([a-z-]+)\)$/)
        if (link) {
          return (
            <Link key={i} href={`/docs/ai-control-api#${link[2]}`} className="underline underline-offset-2 text-[#37322F]">
              {link[1]}
            </Link>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}

function P({ text }: { text: string }) {
  return (
    <p className="text-[#605A57] text-base leading-7 font-sans">
      <Rich text={text} />
    </p>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-6 flex flex-col gap-2 text-[#605A57] text-base leading-7 font-sans">
      {items.map((item) => (
        <li key={item}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  )
}

/** 앱이 주는 부품 — 체크리스트처럼 한 줄씩(제보 ce2564ce · 「체크리스트처럼 따로 나누어서 컴팩트하게」) */
function Checklist({ intro, items }: { intro: string; items: string[] }) {
  return (
    <>
      <P text={intro} />
      <ul className="w-full rounded-lg border border-[rgba(55,50,47,0.12)] bg-white divide-y divide-[rgba(55,50,47,0.08)] font-sans">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 px-4 py-2.5 text-[15px] leading-6 text-[#605A57]">
            <Check className="mt-1 h-4 w-4 shrink-0 text-[#37322F]" aria-hidden="true" />
            <span>
              <Rich text={item} />
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Tree({ children }: { children: string }) {
  return (
    <pre className="w-full overflow-x-auto rounded-lg bg-[#1C1B1F] text-[#E7E5E4] text-[13px] leading-6 p-4 font-mono">
      <code>{children}</code>
    </pre>
  )
}

function Table({ data }: { data: TableData }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-[rgba(55,50,47,0.12)]">
      <table className="w-full text-sm font-sans">
        <thead className="bg-[#F5F5F4] text-left text-[#37322F]">
          <tr>
            {data.head.map((cell, i) => (
              <th key={i} className="px-4 py-2.5 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[#605A57]">
          {data.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-[rgba(55,50,47,0.08)] align-top">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2.5 leading-6">
                  <Rich text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


/** 두 글을 한 칸에 겹쳐 두고 하나만 보인다 — 칸 크기가 둘 중 큰 쪽으로 고정돼 글이 바뀌어도 둘레가 안 움직인다(576babb0 · be0d74fd) */
function Overlay<K extends string>({ shown, items }: { shown: K; items: [K, React.ReactNode][] }) {
  return (
    <span className="grid [&>*]:col-start-1 [&>*]:row-start-1">
      {items.map(([key, node]) => (
        <span key={key} className={key === shown ? undefined : "invisible"} aria-hidden={key === shown ? undefined : true}>
          {node}
        </span>
      ))}
    </span>
  )
}

// ───────── 메모 ─────────

type Memos = Record<string, string>
type MemoApi = { memos: Memos; setMemo: (key: string, text: string) => void; admin: boolean }

function MemoBox({ memoKey, api, ui }: { memoKey: string; api: MemoApi; ui: Content["ui"] }) {
  return (
    <textarea
      {...{ [COPY_IGNORE_ATTR]: "" }}
      value={api.memos[memoKey] ?? ""}
      onChange={(e) => api.setMemo(memoKey, e.target.value)}
      placeholder={ui.memoPlaceholder}
      rows={3}
      className="w-full rounded-md border border-[rgba(55,50,47,0.2)] bg-[#FFFDF7] px-3 py-2 text-sm font-sans text-[#37322F] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#37322F]"
    />
  )
}

function MemoToggle({ open, has, onClick, ui }: { open: boolean; has: boolean; onClick: () => void; ui: Content["ui"] }) {
  return (
    <button type="button" {...{ [COPY_IGNORE_ATTR]: "" }} onClick={onClick} aria-expanded={open} className={SMALL_BUTTON}>
      <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
      {ui.memo}
      {has ? <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" aria-hidden="true" /> : null}
    </button>
  )
}

function CopyButton({ getText, ui }: { getText: () => string; ui: Content["ui"] }) {
  const [copied, copy] = useCopied()
  return (
    <button type="button" {...{ [COPY_IGNORE_ATTR]: "" }} onClick={() => copy(getText())} className={SMALL_BUTTON}>
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? ui.copied : ui.copy}
    </button>
  )
}

/** 절 — 제목 옆에 메모 · 복사(절을 마크다운으로 + 메모) */
function Section({ id, title, ui, api, children }: { id: string; title: string; ui: Content["ui"]; api: MemoApi; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const memoKey = `sec:${id}`
  const memo = api.memos[memoKey] ?? ""
  const [open, setOpen] = useState(false)
  const getText = () => {
    const body = ref.current ? sectionToMarkdown(ref.current) : `## ${title}`
    return memo.trim() ? `${body}\n\n> ${ui.memo}: ${memo.trim().replace(/\n/g, "\n> ")}` : body
  }
  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-heading`} data-copy-root="" className="flex flex-col gap-4 scroll-mt-24">
      <div className="flex items-start justify-between gap-3">
        <h2 id={`${id}-heading`} className="text-[#37322F] text-2xl sm:text-3xl font-semibold font-sans tracking-tight">
          {title}
        </h2>
        {api.admin ? (
          <div className="flex gap-2 mt-1 sm:mt-1.5" {...{ [COPY_IGNORE_ATTR]: "" }}>
            <MemoToggle open={open || Boolean(memo)} has={Boolean(memo.trim())} onClick={() => setOpen((v) => !v)} ui={ui} />
            <CopyButton getText={getText} ui={ui} />
          </div>
        ) : null}
      </div>
      {api.admin && (open || memo) ? (
        <div {...{ [COPY_IGNORE_ATTR]: "" }}>
          <MemoBox memoKey={memoKey} api={api} ui={ui} />
        </div>
      ) : null}
      {children}
    </section>
  )
}

// ───────── 그림 아래 설명 ─────────

function PointCard({ point, open, onToggle, ui, api }: { point: Point; open: boolean; onToggle: () => void; ui: Content["ui"]; api: MemoApi }) {
  const memoKey = `pt:${point.id}`
  const memo = api.memos[memoKey] ?? ""
  const getText = () => {
    const body = `### ${point.label}\n\n${point.body.join("\n\n")}`
    return memo.trim() ? `${body}\n\n> ${ui.memo}: ${memo.trim().replace(/\n/g, "\n> ")}` : body
  }
  return (
    <li
      id={`${POINT_PREFIX}${point.id}`}
      className={`scroll-mt-28 rounded-lg border transition-colors ${open ? "border-[#37322F] bg-[#FBFAF9]" : "border-[rgba(55,50,47,0.12)] bg-white"}`}
    >
      <button
        type="button"
        {...{ [COPY_IGNORE_ATTR]: "" }}
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="text-[#37322F] text-base font-semibold font-sans">
          {point.label}
          {api.admin && memo.trim() ? <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-[#C2410C] align-middle" aria-hidden="true" /> : null}
        </span>
        <span className="text-[#605A57] text-sm" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <div className="px-4 pb-4 flex flex-col gap-3">
          {point.body.map((para) => (
            <P key={para} text={para} />
          ))}
          {api.admin ? (
            <>
              <MemoBox memoKey={memoKey} api={api} ui={ui} />
              <div className="flex gap-2 justify-end">
                <CopyButton getText={getText} ui={ui} />
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

function Points({ points, active, onToggle, ui, api }: { points: Point[]; active: string | null; onToggle: (id: string) => void; ui: Content["ui"]; api: MemoApi }) {
  return (
    <ul className="w-full flex flex-col gap-2">
      {points.map((point) => (
        <PointCard key={point.id} point={point} open={active === point.id} onToggle={() => onToggle(point.id)} ui={ui} api={api} />
      ))}
    </ul>
  )
}

function Hint({ text }: { text: string }) {
  return <p className="text-[#605A57] text-sm font-sans text-center">👆 {text}</p>
}

// ───────── 화면 ─────────

export function HowItRunsView() {
  const [lang, setLang] = useState<Lang>("en")
  const [active, setActive] = useState<string | null>(null)
  const [memos, setMemos] = useState<Memos>({})
  const [feedback, setFeedback] = useState<FeedbackItem[]>([])
  const t = CONTENT[lang]

  // 처음 한 번 — ?lang=ko · 저장한 언어 · 브라우저 언어 순, 주소의 #p-<점> 이면 그 설명을 연다
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang")
    const saved = readStore(LANG_KEY)
    const pick = [fromUrl, saved, navigator.language?.startsWith("ko") ? "ko" : null].find((v): v is Lang => LANGS.includes(v as Lang))
    if (pick) setLang(pick)
    if (fromUrl && pick === fromUrl) writeStore(LANG_KEY, pick) // 주소로 고른 언어도 다음 방문에 남긴다
    try {
      setMemos(JSON.parse(readStore(MEMO_KEY) ?? "{}") as Memos)
    } catch {
      /* 깨진 저장값은 버린다 */
    }
    try {
      const saved = JSON.parse(readStore(FEEDBACK_KEY) ?? "[]")
      // 모양이 깨진 항목(quote · note 가 문자열이 아님)은 버린다 — 그대로 두면 .slice 에서 페이지가 죽는다(CLI 팀장 리뷰)
      if (Array.isArray(saved)) setFeedback(saved.filter((x): x is FeedbackItem => typeof x?.quote === "string" && typeof x?.note === "string" && typeof x?.id === "string"))
    } catch {
      /* 깨진 저장값은 버린다 */
    }
    if (window.location.hash.startsWith(`#${POINT_PREFIX}`)) setActive(window.location.hash.slice(1 + POINT_PREFIX.length))
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // 언어를 바꾸면 글 길이가 달라 아래가 밀린다 — 화면 맨 위에 걸친 글 덩어리를 같은 높이에 다시 둔다(576babb0 · 「화면이 울렁거림」)
  const readingPlace = useRef<{ id: string; top: number } | null>(null)
  const changeLang = (next: Lang) => {
    if (next === lang) return
    if (window.scrollY > 0) {
      // 화면 맨 위에 걸쳤거나 그 바로 위의 표지 — 없으면 화면 안의 첫 표지
      // 그림(svg) 속 id(제목·화살표 표식)는 상자가 0 이라 자리 표지가 못 된다
      const marks = Array.from(document.querySelectorAll<HTMLElement>(READING_MARKS)).filter((el) => el.id && el instanceof HTMLElement && el.getBoundingClientRect().height > 0)
      // 화면 안에서 맨 위에 보이는 표지를 먼저 — 화면 위로 지나간 큰 절(<section>)을 잡으면 그 절 안 글 길이만큼 밀린다(폰 390 에서 56px · fb-1203)
      const visible = marks.filter((el) => el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().top < window.innerHeight)
      const above = marks.filter((el) => el.getBoundingClientRect().top < 0)
      const mark = visible.length
        ? visible.reduce((a, b) => (b.getBoundingClientRect().top < a.getBoundingClientRect().top ? b : a))
        : above.length
          ? above.reduce((a, b) => (b.getBoundingClientRect().top > a.getBoundingClientRect().top ? b : a))
          : null
      readingPlace.current = mark ? { id: mark.id, top: mark.getBoundingClientRect().top } : null
    }
    setLang(next)
    writeStore(LANG_KEY, next)
  }
  useLayoutEffect(() => {
    const place = readingPlace.current
    readingPlace.current = null
    if (!place) return
    const mark = document.getElementById(place.id)
    if (mark) window.scrollBy(0, mark.getBoundingClientRect().top - place.top)
  }, [lang])

  const setMemo = useCallback((key: string, text: string) => {
    setMemos((prev) => {
      const next = { ...prev, [key]: text }
      if (!text.trim()) delete next[key]
      writeStore(MEMO_KEY, JSON.stringify(next))
      return next
    })
  }, [])
  const admin = useFeedbackUnlocked()
  const saveFeedback = useCallback((update: (prev: FeedbackItem[]) => FeedbackItem[]) => {
    setFeedback((prev) => {
      const next = update(prev)
      writeStore(FEEDBACK_KEY, JSON.stringify(next))
      return next
    })
  }, [])
  const addFeedback = useCallback((item: FeedbackItem) => saveFeedback((prev) => [...prev, item]), [saveFeedback])
  const removeFeedback = useCallback((id: string) => saveFeedback((prev) => prev.filter((it) => it.id !== id)), [saveFeedback])
  const api: MemoApi = { memos, setMemo, admin }

  // 그림을 누르면 — 그 설명을 열고 아래로 굴린다. 같은 점을 다시 누르면 닫는다(설명 머리를 눌렀을 때만)
  const select = useCallback((id: string) => {
    setActive(id)
    window.history.replaceState(null, "", `#${POINT_PREFIX}${id}`)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.requestAnimationFrame(() =>
      document.getElementById(`${POINT_PREFIX}${id}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }),
    )
  }, [])
  const toggle = useCallback((id: string) => setActive((cur) => (cur === id ? null : id)), [])

  // 메모 모두 복사 — 지금 언어의 제목으로 묶는다
  const labels = useMemo(() => {
    const map: Record<string, string> = {}
    for (const group of t.nav) for (const item of group.items) map[`sec:${item.id}`] = item.label
    for (const p of [...t.who.points, ...t.start.points, ...t.loop.points]) map[`pt:${p.id}`] = p.label
    return map
  }, [t])
  const memoEntries = Object.entries(memos).filter(([, v]) => v.trim())
  // 메모와 드래그 피드백을 한 번에 — 에이전트 대화에 그대로 붙여 넣는 꼴
  const noteCount = memoEntries.length + feedback.length
  const allMemos = () =>
    [
      `# ${t.title} — ${t.ui.memo}`,
      window.location.href.split("#")[0],
      ...memoEntries.map(([k, v]) => `## ${labels[k] ?? k}\n${v.trim()}`),
      feedbackMarkdown(feedback, t.ui),
    ]
      .filter(Boolean)
      .join("\n\n")
  const [allCopied, copyAll] = useCopied()

  return (
    <PageWrapper>
      <div className="w-full max-w-[1060px] mx-auto px-4 md:px-8 pb-20 grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <DocsSidebar groups={t.nav} />

        <article className="min-w-0 flex flex-col gap-12" lang={lang} {...{ [FEEDBACK_ROOT_ATTR]: "" }}>
          <header className="pt-8 pb-8 border-b border-[rgba(55,50,47,0.12)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Link href="/docs" className="text-[#605A57] hover:text-[#37322F] text-sm font-sans w-fit">
                {t.ui.back}
              </Link>
              <div className="flex items-center gap-2">
                {/* 메모 복사 먼저, 언어 단추는 맨 오른쪽 — 단추 글 길이가 언어마다 달라 앞에 두면 언어 단추가 좌우로 뛴다(576babb0) */}
                {admin ? (
                <button
                  type="button"
                  onClick={() => copyAll(allMemos())}
                  disabled={!noteCount}
                  title={noteCount ? t.ui.memoNote : t.ui.noMemos}
                  className={`${SMALL_BUTTON} disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {allCopied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />}
                  <Overlay shown={allCopied ? "copied" : "label"} items={[["label", t.ui.copyAll(noteCount)], ["copied", t.ui.copied]]} />
                </button>
                ) : null}
                <div role="group" aria-label="Language" className="inline-flex rounded-md border border-[rgba(55,50,47,0.15)] bg-white p-0.5">
                  {LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => changeLang(l)}
                      aria-pressed={lang === l}
                      className={`px-2.5 py-1 rounded text-xs font-medium font-sans ${lang === l ? "bg-[#37322F] text-white" : "text-[#605A57] hover:text-[#37322F]"}`}
                    >
                      {LANG_NAMES[l]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {/* 제목·머리글은 두 언어를 겹쳐 둔다 — 영어가 한 줄 더 길어 맨 위에서 언어를 바꾸면 아래 전체가 52px 뛰었다(fb-1203 실측) */}
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#37322F]">
              <Overlay shown={lang} items={LANGS.map((l) => [l, <span key={l} lang={l}>{CONTENT[l].title}</span>])} />
            </h1>
            <p className="text-lg text-[#605A57] font-sans leading-8 max-w-2xl">
              <Overlay shown={lang} items={LANGS.map((l) => [l, <span key={l} lang={l}>{CONTENT[l].lead}</span>])} />
            </p>
            {admin ? (
              <>
                <p className="text-[#605A57] text-sm font-sans">
                  <Overlay shown={lang} items={LANGS.map((l) => [l, <span key={l} lang={l}>{CONTENT[l].ui.memoNote} {CONTENT[l].ui.dragHint}</span>])} />
                </p>
                <FeedbackList items={feedback} ui={t.ui} onRemove={removeFeedback} />
                <DragFeedback ui={t.ui} onAdd={addFeedback} />
              </>
            ) : null}
            <DocsMobileToc groups={t.nav} />
          </header>

          <Section id="overview" title={t.overview.title} ui={t.ui} api={api}>
            <Checklist intro={t.overview.intro} items={t.overview.parts} />
            {t.overview.paras.map((p) => (
              <P key={p} text={p} />
            ))}
          </Section>

          <Section id="roles" title={t.roles.title} ui={t.ui} api={api}>
            <Hint text={t.ui.hint} />
            <WhoDoesWhatDiagram t={t.who} active={active} onSelect={select} />
            <Points points={t.who.points} active={active} onToggle={toggle} ui={t.ui} api={api} />
            <Table data={t.roles.table} />
          </Section>

          <Section id="folder" title={t.folder.title} ui={t.ui} api={api}>
            <P text={t.folder.para} />
            <Tree>{t.folder.tree}</Tree>
          </Section>

          <Section id="batches" title={t.batches.title} ui={t.ui} api={api}>
            <P text={t.batches.para} />
            <Tree>{t.batches.tree}</Tree>
          </Section>

          <Section id="lead-start" title={t.leadStart.title} ui={t.ui} api={api}>
            <Hint text={t.ui.hint} />
            <LeadStartDiagram t={t.start} active={active} onSelect={select} />
            <Points points={t.start.points} active={active} onToggle={toggle} ui={t.ui} api={api} />
            <Bullets items={t.leadStart.bullets} />
          </Section>

          <Section id="lead-guides" title={t.guides.title} ui={t.ui} api={api}>
            <p className="text-[#605A57] text-base leading-7 font-sans">
              <Rich text={t.guides.para} />
            </p>
            <Hint text={t.ui.hint} />
            <GuideLoopDiagram t={t.loop} active={active} onSelect={select} />
            <Points points={t.loop.points} active={active} onToggle={toggle} ui={t.ui} api={api} />
            <Table data={t.guides.table} />
            <Bullets items={t.guides.bullets} />
          </Section>

          <Section id="where" title={t.where.title} ui={t.ui} api={api}>
            <Table data={t.where.table} />
          </Section>

          <Section id="round" title={t.round.title} ui={t.ui} api={api}>
            <P text={t.round.para} />
            <Table data={t.round.table} />
            <P text={t.round.after} />
          </Section>

          <Section id="rules" title={t.rules.title} ui={t.ui} api={api}>
            <Bullets items={t.rules.bullets} />
          </Section>

          <Section id="build" title={t.build.title} ui={t.ui} api={api}>
            <Bullets items={t.build.bullets} />
          </Section>
        </article>
      </div>
    </PageWrapper>
  )
}
