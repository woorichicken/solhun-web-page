"use client"

// 「Writing a plugin」 그림 한 장 — 폴더 → 네 구성 요소 → 앱이 모든 호출을 중계. 손으로 그린 인라인 SVG이고,
// 상자 · 화살표가 그림 아래 설명(Point)의 단추다. 폭 360 viewBox(폰 390px 에서도 글자 11px 이상). 글은 content.ts 에서 받는다.
import type React from "react"
import type { Content } from "./content"

const INK = "#37322F"
const MUTED = "#605A57"
const LINE = "rgba(55,50,47,0.35)"
const SOFT = "#F5F5F4"
const ACTIVE_FILL = "#EAE4DE"
const VIEW_WIDTH = 360
const HEIGHT = 352
const PART_WIDTH = 80
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace"
const SMALL_FONT = 12.5
const HIT_STROKE = 18

type Props = { t: Content["diagram"]; active: string | null; onSelect: (pointId: string) => void }

function Hot({ id, label, onSelect, children }: { id: string; label: string; onSelect: (id: string) => void; children: React.ReactNode }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#37322F] hover:opacity-80"
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(id)
        }
      }}
    >
      {children}
    </g>
  )
}

function Box({ x, y, w, h, lines, fill = "#FFFFFF", dashed = false, mono = false, active = false }: {
  x: number
  y: number
  w: number
  h: number
  lines: string[]
  fill?: string
  dashed?: boolean
  mono?: boolean
  active?: boolean
}) {
  const lineGap = 17
  const top = y + h / 2 - ((lines.length - 1) * lineGap) / 2 + 5
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={active ? ACTIVE_FILL : fill}
        stroke={active ? INK : LINE}
        strokeWidth={active ? 2 : 1}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      {lines.map((line, i) => (
        <text
          key={`${i}-${line}`}
          x={x + w / 2}
          y={top + i * lineGap}
          textAnchor="middle"
          fontSize={i === 0 ? 14 : SMALL_FONT}
          fontWeight={i === 0 ? 600 : 400}
          fill={i === 0 ? INK : MUTED}
          fontFamily={mono && i > 0 ? MONO : "inherit"}
        >
          {line}
        </text>
      ))}
    </>
  )
}

function Arrow({ marker, x1, y1, x2, y2, active = false }: { marker: string; x1: number; y1: number; x2: number; y2: number; active?: boolean }) {
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={HIT_STROKE} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={active ? INK : LINE} strokeWidth={active ? 2.5 : 1.5} markerEnd={`url(#${marker})`} />
    </>
  )
}

export function PluginPartsDiagram({ t, active, onSelect }: Props) {
  const m = "plugin-arrow"
  const is = (id: string) => active === id
  const L = (id: string) => t.points.find((p) => p.id === id)?.label ?? id
  const partX = [8, 96, 184, 272]
  const parts: [string, [string, string]][] = [
    ["server", t.server],
    ["panel", t.panel],
    ["mentions", t.mentions],
    ["usage", t.usage],
  ]
  return (
    <figure className="w-full flex flex-col items-center gap-2 m-0">
      <svg viewBox={`0 0 ${VIEW_WIDTH} ${HEIGHT}`} className="w-full max-w-[520px] h-auto select-none" role="group" aria-labelledby="plugin-parts-title" fontFamily="ui-sans-serif, system-ui, sans-serif">
        <title id="plugin-parts-title">{t.title}</title>
        <defs>
          <marker id={m} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={LINE} />
          </marker>
        </defs>
        <Hot id="folder" label={L("folder")} onSelect={onSelect}>
          <Box x={40} y={8} w={280} h={52} lines={[t.folder[0], t.folder[1]]} mono fill={SOFT} active={is("folder")} />
          {partX.map((x) => (
            <Arrow key={x} marker={m} x1={180 + (x + PART_WIDTH / 2 - 180) * 0.5} y1={62} x2={x + PART_WIDTH / 2} y2={108} active={is("folder")} />
          ))}
        </Hot>
        {parts.map(([id, lines], i) => (
          <Hot key={id} id={id} label={L(id)} onSelect={onSelect}>
            <Box x={partX[i]} y={110} w={PART_WIDTH} h={58} lines={[lines[0], lines[1]]} active={is(id)} />
          </Hot>
        ))}
        <Hot id="relay" label={L("relay")} onSelect={onSelect}>
          {partX.map((x) => (
            <g key={x}>
              <Arrow marker={m} x1={x + 28} y1={170} x2={x + 28} y2={216} active={is("relay")} />
              <Arrow marker={m} x1={x + 52} y1={216} x2={x + 52} y2={170} active={is("relay")} />
            </g>
          ))}
          <Box x={8} y={218} w={344} h={50} lines={[t.app[0], t.app[1]]} fill={SOFT} active={is("relay")} />
        </Hot>
        <Hot id="switches" label={L("switches")} onSelect={onSelect}>
          <rect
            x={8}
            y={292}
            width={344}
            height={52}
            rx={8}
            fill={is("switches") ? ACTIVE_FILL : "#FFFFFF"}
            stroke={is("switches") ? INK : LINE}
            strokeWidth={is("switches") ? 2 : 1}
            strokeDasharray={is("switches") ? undefined : "5 4"}
          />
          <text x={180} y={314} textAnchor="middle" fontSize={14} fill={INK} fontWeight={600}>
            {t.switches[0]}
          </text>
          <text x={180} y={334} textAnchor="middle" fontSize={SMALL_FONT} fill={MUTED}>
            {t.switches[1]}
          </text>
        </Hot>
      </svg>
      <figcaption className="text-[#605A57] text-sm font-sans text-center max-w-xl">{t.caption}</figcaption>
    </figure>
  )
}
