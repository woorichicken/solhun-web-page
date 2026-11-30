"use client"

// 글을 드래그하면 그 자리에 「피드백」 단추 → 인용 + 코멘트를 적어 저장한다(관리자만 — view.tsx 가 admin 일 때만 그린다).
// 저장은 방문자 브라우저(localStorage)뿐이고 메모와 함께 「메모 복사」로 나간다 — 사람 결정 2026-11-30 「메모와 같이 모으기」.
// 폰에서는 길게 눌러 고른다 — mouseup 대신 selectionchange 를 쓰는 이유다.
import type React from "react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { MessageSquarePlus } from "lucide-react"
import type { Content } from "./content"

export type FeedbackItem = { id: string; quote: string; note: string; section: string; at: string }

const ROOT_ATTR = "data-feedback-root"
const UI_ATTR = "data-feedback-ui"
const MAX_QUOTE = 600            // 인용을 이만큼까지만 남긴다 — 한 절을 통째로 끌어도 저장이 커지지 않게
const SHOWN_QUOTE = 180          // 입력창 위에 보여 주는 인용 길이
const SETTLE_MS = 250            // 드래그가 끝나기를 기다리는 시간(선택이 바뀌는 동안 단추가 떨지 않게)
const GAP_PX = 8
const POPOVER_WIDTH = 300

type Picked = { quote: string; section: string; x: number; y: number }

function readSelection(): Picked | null {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null
  const quote = sel.toString().replace(/\s+/g, " ").trim()
  if (!quote) return null
  const range = sel.getRangeAt(0)
  const node = range.commonAncestorContainer
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement
  if (!el?.closest(`[${ROOT_ATTR}]`) || el.closest(`textarea, input, button, [${UI_ATTR}]`)) return null
  const rect = range.getBoundingClientRect()
  const section = el.closest("section[id]")?.querySelector("h2")?.textContent?.trim() ?? ""
  // 문서 좌표로 둔다 — 단추가 body 에 붙어 스크롤과 함께 움직인다
  return { quote: quote.slice(0, MAX_QUOTE), section, x: rect.left + rect.width / 2 + window.scrollX, y: rect.bottom + window.scrollY }
}

export function DragFeedback({ ui, onAdd }: { ui: Content["ui"]; onAdd: (item: FeedbackItem) => void }) {
  const [picked, setPicked] = useState<Picked | null>(null)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState("")
  const [mounted, setMounted] = useState(false)
  const noteRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (editing) return
    let timer = 0
    const onChange = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setPicked(readSelection()), SETTLE_MS)
    }
    document.addEventListener("selectionchange", onChange)
    return () => {
      document.removeEventListener("selectionchange", onChange)
      window.clearTimeout(timer)
    }
  }, [editing])

  useEffect(() => {
    if (editing) noteRef.current?.focus()
  }, [editing])

  const close = () => {
    setEditing(false)
    setPicked(null)
    setNote("")
  }

  const save = () => {
    if (!picked || !note.trim()) return
    onAdd({ id: `${Date.now()}`, quote: picked.quote, note: note.trim(), section: picked.section, at: new Date().toISOString() })
    window.getSelection()?.removeAllRanges()
    close()
  }

  if (!mounted || !picked) return null

  // 화면 밖으로 안 나가게 가로를 잘라 둔다
  const half = (editing ? POPOVER_WIDTH : 0) / 2
  const minX = window.scrollX + GAP_PX + half
  const maxX = window.scrollX + document.documentElement.clientWidth - GAP_PX - half
  const left = Math.min(Math.max(picked.x, minX), maxX)
  // 드래그가 끝나기 전에 단추가 선택을 지우면 안 된다 — 누르는 순간의 기본 동작(선택 해제)을 막는다
  const keepSelection = (e: React.SyntheticEvent) => e.preventDefault()

  return createPortal(
    <div
      {...{ [UI_ATTR]: "" }}
      style={{ position: "absolute", top: picked.y + GAP_PX, left, transform: "translateX(-50%)", zIndex: 60 }}
    >
      {editing ? (
        <div
          role="dialog"
          aria-label={ui.feedback}
          className="rounded-lg border border-[rgba(55,50,47,0.2)] bg-white shadow-lg p-3 flex flex-col gap-2 font-sans"
          style={{ width: POPOVER_WIDTH }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close()
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save()
          }}
        >
          <blockquote className="border-l-2 border-[#C2410C] pl-2 text-xs text-[#605A57] leading-5">
            {picked.quote.length > SHOWN_QUOTE ? `${picked.quote.slice(0, SHOWN_QUOTE)}…` : picked.quote}
          </blockquote>
          <textarea
            ref={noteRef}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={ui.feedbackPlaceholder}
            rows={3}
            className="w-full rounded-md border border-[rgba(55,50,47,0.2)] bg-[#FFFDF7] px-2 py-1.5 text-sm text-[#37322F] focus:outline-none focus:border-[#37322F]"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className="px-2.5 py-1 rounded-md text-xs text-[#605A57] hover:text-[#37322F]">
              {ui.cancel}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!note.trim()}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#37322F] text-white disabled:opacity-40"
            >
              {ui.save}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onMouseDown={keepSelection}
          onPointerDown={keepSelection}
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#37322F] text-white px-3 py-1.5 text-xs font-medium font-sans shadow-md"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          {ui.feedback}
        </button>
      )}
    </div>,
    document.body,
  )
}

/** 저장한 피드백 목록 — 머리말 아래. 지울 수 있다 */
export function FeedbackList({ items, ui, onRemove }: { items: FeedbackItem[]; ui: Content["ui"]; onRemove: (id: string) => void }) {
  if (!items.length) return null
  return (
    <details {...{ [UI_ATTR]: "" }} className="rounded-lg border border-[rgba(55,50,47,0.12)] bg-white px-4 py-3 font-sans">
      <summary className="cursor-pointer text-sm font-medium text-[#37322F]">{ui.feedbackList(items.length)}</summary>
      <ul className="mt-3 flex flex-col gap-3">
        {items.map((it) => (
          <li key={it.id} className="flex flex-col gap-1">
            <blockquote className="border-l-2 border-[#C2410C] pl-2 text-xs text-[#605A57] leading-5">
              {it.section ? <span className="font-medium text-[#37322F]">{it.section} · </span> : null}
              {it.quote.length > SHOWN_QUOTE ? `${it.quote.slice(0, SHOWN_QUOTE)}…` : it.quote}
            </blockquote>
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-[#37322F] whitespace-pre-wrap">{it.note}</p>
              <button type="button" onClick={() => onRemove(it.id)} className="shrink-0 text-xs text-[#605A57] hover:text-[#C2410C]">
                {ui.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function feedbackMarkdown(items: FeedbackItem[], ui: Content["ui"]): string {
  if (!items.length) return ""
  return [
    `## ${ui.feedbackList(items.length)}`,
    ...items.map((it) => `${it.section ? `(${it.section}) ` : ""}> ${it.quote.replace(/\n/g, " ")}\n- ${it.note.replace(/\n/g, "\n  ")}`),
  ].join("\n\n")
}

export const FEEDBACK_ROOT_ATTR = ROOT_ATTR
