"use client"

import { useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { Maximize2, MoveHorizontal } from "lucide-react"
import type { Area, ScreenChange, Shot } from "@/lib/changelog-shots"
import { ShotDialog, type Side } from "./shot-dialog"
import styles from "./screen-comparison.module.css"

type Mode = "side" | "overlay"

const MODES: { value: Mode; label: string }[] = [
  { value: "side", label: "Side by side" },
  { value: "overlay", label: "Overlay" },
]

// Same width as the media query in the stylesheet, which draws the first paint.
const PHONE_QUERY = "(max-width: 767px)"
const KEY_STEP = 5
const START_SPLIT = 50

function subscribeToPhone(onChange: () => void) {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const isPhoneNow = () => window.matchMedia(PHONE_QUERY).matches
const isPhoneOnServer = () => false
const toPercent = (value: number) => Math.min(100, Math.max(0, value))

function splitAfterKey(key: string, split: number): number | null {
  if (key === "ArrowLeft" || key === "ArrowDown") return toPercent(split - KEY_STEP)
  if (key === "ArrowRight" || key === "ArrowUp") return toPercent(split + KEY_STEP)
  if (key === "Home") return 0
  if (key === "End") return 100
  return null
}

function ShotFrame({ shot, highlight, onClick }: { shot: Shot; highlight: Area | null; onClick: () => void }) {
  return (
    <div className={styles.frame} onClick={onClick}>
      <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" draggable={false} />
      {highlight && (
        <span
          aria-hidden="true"
          className={styles.highlight}
          style={{ left: `${highlight.left}%`, top: `${highlight.top}%`, width: `${highlight.width}%`, height: `${highlight.height}%` }}
        />
      )}
    </div>
  )
}

interface ScreenComparisonProps {
  change: ScreenChange
  version: string
  previousVersion: string
}

export function ScreenComparison({ change, version, previousVersion }: ScreenComparisonProps) {
  const { before, after } = change
  const isPhone = useSyncExternalStore(subscribeToPhone, isPhoneNow, isPhoneOnServer)
  const [chosenMode, setChosenMode] = useState<Mode | null>(null)
  const [split, setSplit] = useState(START_SPLIT)
  const [enlarged, setEnlarged] = useState<Side | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const mode: Mode = chosenMode ?? (isPhone ? "overlay" : "side")
  const canDrag = before !== null && mode === "overlay"
  const isPortrait = after.height > after.width

  const moveSplitTo = (clientX: number) => {
    const stage = stageRef.current?.getBoundingClientRect()
    if (stage) setSplit(toPercent(((clientX - stage.left) / stage.width) * 100))
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canDrag || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    moveSplitTo(event.clientX)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (canDrag && event.currentTarget.hasPointerCapture(event.pointerId)) moveSplitTo(event.clientX)
  }

  const handleSliderKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = splitAfterKey(event.key, split)
    if (next === null) return
    event.preventDefault()
    setSplit(next)
  }

  const enlargeOnClick = (side: Side) => () => {
    if (!canDrag) setEnlarged(side)
  }

  return (
    <article id={change.id} data-testid="screen-change" className="mt-12 scroll-mt-28">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h3 className="font-serif text-2xl font-medium leading-snug text-[#37322F]">{change.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-[#605A57]">{change.description}</p>
        </div>
        <div className="flex flex-none items-center gap-2">
          {before && (
            <div role="group" aria-label={`Compare: ${change.title}`} className="flex rounded-full border border-[rgba(55,50,47,0.12)] bg-white p-1">
              {MODES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => setChosenMode(value)}
                  className="min-h-9 cursor-pointer rounded-full px-4 text-[13px] font-medium text-[#605A57] aria-pressed:bg-[#37322F] aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            aria-label={`Enlarge: ${change.title}`}
            onClick={() => setEnlarged("after")}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[rgba(55,50,47,0.12)] bg-white text-[#605A57] hover:text-[#37322F]"
          >
            <Maximize2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        data-mode={before ? (chosenMode ?? "auto") : "single"}
        data-portrait={isPortrait}
        className={styles.stage}
        style={{ "--split": `${split}%` } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        {before && (
          <figure className={styles.before}>
            <figcaption>Before · v{previousVersion}</figcaption>
            <ShotFrame shot={before} highlight={change.highlight} onClick={enlargeOnClick("before")} />
          </figure>
        )}
        <figure className={styles.after}>
          <figcaption>{before ? "After" : "New"} · v{version}</figcaption>
          <ShotFrame shot={after} highlight={change.highlight} onClick={enlargeOnClick("after")} />
        </figure>
        {before && (
          <div
            role="slider"
            tabIndex={0}
            aria-label={`How much of the earlier screen is shown: ${change.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split)}
            className={styles.divider}
            onKeyDown={handleSliderKey}
          >
            <span className={styles.handle}><MoveHorizontal size={18} aria-hidden="true" /></span>
          </div>
        )}
      </div>

      {enlarged && (
        <ShotDialog change={change} version={version} previousVersion={previousVersion} side={enlarged} onSideChange={setEnlarged} onClose={() => setEnlarged(null)} />
      )}
    </article>
  )
}
