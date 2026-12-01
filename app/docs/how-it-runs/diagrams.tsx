"use client"

// 「How a team of agents runs」 그림 세 장 — 손으로 그린 인라인 SVG. 상자 · 화살표가 그림 아래 설명(Point)의 단추다.
// 폭 360 viewBox 로 그려 폰(390px)에서도 글자가 11px 아래로 줄지 않게 한다(실측 11.9px). 데스크톱은 최대 520px.
// 글은 content.ts 에서 받는다 — 여기에는 좌표만 있다.
import type React from "react"
import type { Content } from "./content"

const INK = "#37322F"
const MUTED = "#605A57"
const LINE = "rgba(55,50,47,0.35)"
const SOFT = "#F5F5F4"
const ACTIVE_FILL = "#EAE4DE"
const VIEW_WIDTH = 360
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace"
// 가장 작은 글자 — 실제 페이지 틀 안에서 그림 폭이 326px(폰 390)라 12 는 10.9px 로 줄었다. 12.5 → 11.3px
const SMALL_FONT = 12.5
// 화살표를 누르기 쉽게 — 보이는 선은 1.5px, 누르는 띠는 이만큼
const HIT_STROKE = 18

export type DiagramProps = { active: string | null; onSelect: (pointId: string) => void }

// 누를 수 있는 묶음 — 마우스 · 키보드(Enter · Space) 둘 다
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
          fontSize={i === 0 ? 14 : 12.5}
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

function Arrow({ marker, x1, y1, x2, y2, active = false, label, labelX, labelY }: {
  marker: string
  x1: number
  y1: number
  x2: number
  y2: number
  active?: boolean
  label?: string
  labelX?: number
  labelY?: number
}) {
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={HIT_STROKE} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={active ? INK : LINE} strokeWidth={active ? 2.5 : 1.5} markerEnd={`url(#${marker})`} />
      {label ? (
        <text x={labelX ?? x1 + 8} y={labelY ?? (y1 + y2) / 2 + 4} fontSize={SMALL_FONT} fill={active ? INK : MUTED} fontWeight={active ? 600 : 400}>
          {label}
        </text>
      ) : null}
    </>
  )
}

function ArrowHead({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={LINE} />
    </marker>
  )
}

function Figure({ id, title, height, caption, children }: {
  id: string
  title: string
  height: number
  caption: string
  children: React.ReactNode
}) {
  return (
    <figure className="w-full flex flex-col items-center gap-2 m-0">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        className="w-full max-w-[520px] h-auto select-none"
        role="group"
        aria-labelledby={`${id}-title`}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        <title id={`${id}-title`}>{title}</title>
        {children}
      </svg>
      <figcaption className="text-[#605A57] text-sm font-sans text-center max-w-xl">{caption}</figcaption>
    </figure>
  )
}

function label(points: { id: string; label: string }[], id: string) {
  return points.find((p) => p.id === id)?.label ?? id
}

/** 누가 무엇을 — 사람 → 총괄 → 팀장 → 작업 세션, 보고는 거꾸로 올라온다 */
export function WhoDoesWhatDiagram({ t, active, onSelect }: DiagramProps & { t: Content["who"] }) {
  const m = "who-arrow"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const leadX = [8, 126, 244]
  return (
    <Figure id="who" title={t.title} height={370} caption={t.caption}>
      <defs>
        <ArrowHead id={m} />
      </defs>
      <Hot id="you-chief" label={L("you-chief")} onSelect={onSelect}>
        <Box x={110} y={8} w={140} h={44} lines={[t.you]} fill={SOFT} active={is("you-chief")} />
        <Arrow marker={m} x1={150} y1={54} x2={150} y2={96} label={t.request} labelX={60} labelY={80} active={is("you-chief")} />
        <Arrow marker={m} x1={210} y1={96} x2={210} y2={54} label={t.decisions} labelX={218} labelY={80} active={is("you-chief")} />
      </Hot>
      <Hot id="chief" label={L("chief")} onSelect={onSelect}>
        <Box x={60} y={98} w={240} h={58} lines={t.chief} active={is("chief")} />
      </Hot>
      <Hot id="chief-lead" label={L("chief-lead")} onSelect={onSelect}>
        <Arrow marker={m} x1={120} y1={158} x2={62} y2={200} active={is("chief-lead")} />
        <Arrow marker={m} x1={180} y1={158} x2={180} y2={200} active={is("chief-lead")} />
        <Arrow marker={m} x1={240} y1={158} x2={298} y2={200} active={is("chief-lead")} />
      </Hot>
      <Hot id="lead" label={L("lead")} onSelect={onSelect}>
        {t.leads.map((lines, i) => (
          <Box key={i} x={leadX[i]} y={202} w={108} h={58} lines={lines} active={is("lead")} />
        ))}
      </Hot>
      <Hot id="lead-work" label={L("lead-work")} onSelect={onSelect}>
        {leadX.map((x) => (
          <Arrow key={x} marker={m} x1={x + 54} y1={262} x2={x + 54} y2={300} active={is("lead-work")} />
        ))}
        {leadX.map((x) => (
          <Box key={`w${x}`} x={x} y={302} w={108} h={44} lines={[t.work]} fill={SOFT} active={is("lead-work")} />
        ))}
      </Hot>
      <Hot id="report" label={L("report")} onSelect={onSelect}>
        <rect x={20} y={350} width={320} height={20} fill="transparent" />
        <text x={180} y={364} textAnchor="middle" fontSize={SMALL_FONT} fill={is("report") ? INK : MUTED} fontWeight={is("report") ? 600 : 400}>
          {t.footer} ↑
        </text>
      </Hot>
    </Figure>
  )
}

/** 팀장 세션이 열릴 때 — 첫 프롬프트에는 경로만 들어가고 팀장이 파일을 직접 읽는다 */
export function LeadStartDiagram({ t, active, onSelect }: DiagramProps & { t: Content["start"] }) {
  const m = "start-arrow"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const rowIds = ["role-card", "common", "project", "brief", "guide"]
  return (
    <Figure id="start" title={t.title} height={384} caption={t.caption}>
      <defs>
        <ArrowHead id={m} />
      </defs>
      <Hot id="launcher" label={L("launcher")} onSelect={onSelect}>
        <Box x={40} y={8} w={280} h={52} lines={[t.launcher, "team-lead.mjs open <project>"]} mono active={is("launcher")} />
        <Arrow marker={m} x1={180} y1={62} x2={180} y2={98} label={t.firstPrompt} labelX={190} labelY={84} active={is("launcher")} />
      </Hot>
      <rect x={8} y={100} width={344} height={176} rx={8} fill={SOFT} stroke={LINE} />
      {t.rows.map(([name, file], i) => {
        const y = 128 + i * 32
        const id = rowIds[i]
        const optional = id === "guide" // 가이드가 있을 때만 붙는 칸 — 점선
        return (
          <Hot key={id} id={id} label={L(id)} onSelect={onSelect}>
            <rect
              x={14}
              y={y - 20}
              width={332}
              height={30}
              rx={6}
              fill={is(id) ? ACTIVE_FILL : optional ? "#FFFFFF" : "transparent"}
              stroke={is(id) ? INK : optional ? LINE : "transparent"}
              strokeDasharray={optional && !is(id) ? "5 4" : undefined}
            />
            <text x={24} y={y} fontSize={14} fill={INK} fontWeight={600}>
              {name}
            </text>
            <text x={340} y={y} fontSize={SMALL_FONT} fill={MUTED} textAnchor="end" fontFamily={MONO}>
              {file}
            </text>
          </Hot>
        )
      })}
      <Hot id="lead-session" label={L("lead-session")} onSelect={onSelect}>
        <Arrow marker={m} x1={180} y1={278} x2={180} y2={314} label={t.reads} labelX={190} labelY={300} active={is("lead-session")} />
        <Box x={40} y={316} w={280} h={58} lines={t.session} active={is("lead-session")} />
      </Hot>
    </Figure>
  )
}

/** 팀장 가이드 한 바퀴 — 쌓기 → 승인 → 쓰기 → 고치기, 다음 회차가 다시 센다 */
export function GuideLoopDiagram({ t, active, onSelect }: DiagramProps & { t: Content["loop"] }) {
  const m = "loop-arrow"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  return (
    <Figure id="loop" title={t.title} height={330} caption={t.caption}>
      <defs>
        <ArrowHead id={m} />
      </defs>
      <Arrow marker={m} x1={170} y1={47} x2={190} y2={47} />
      <Arrow marker={m} x1={272} y1={88} x2={272} y2={152} />
      <Arrow marker={m} x1={190} y1={193} x2={170} y2={193} />
      <Arrow marker={m} x1={88} y1={152} x2={88} y2={88} label={t.next} labelX={96} labelY={124} />
      <Hot id="collect" label={L("collect")} onSelect={onSelect}>
        <Box x={8} y={8} w={160} h={78} lines={t.collect} active={is("collect")} />
      </Hot>
      <Hot id="approve" label={L("approve")} onSelect={onSelect}>
        <Box x={192} y={8} w={160} h={78} lines={t.approve} fill={SOFT} active={is("approve")} />
      </Hot>
      <Hot id="use" label={L("use")} onSelect={onSelect}>
        <Box x={192} y={154} w={160} h={78} lines={t.use} active={is("use")} />
      </Hot>
      <Hot id="fix" label={L("fix")} onSelect={onSelect}>
        <Box x={8} y={154} w={160} h={78} lines={t.fix} active={is("fix")} />
      </Hot>
      <Hot id="shared" label={L("shared")} onSelect={onSelect}>
        <rect
          x={8}
          y={256}
          width={344}
          height={62}
          rx={8}
          fill={is("shared") ? ACTIVE_FILL : "#FFFFFF"}
          stroke={is("shared") ? INK : LINE}
          strokeDasharray={is("shared") ? undefined : "5 4"}
        />
        <text x={180} y={281} textAnchor="middle" fontSize={13} fill={INK} fontWeight={600}>
          {t.sharedTitle}
        </text>
        <text x={180} y={302} textAnchor="middle" fontSize={SMALL_FONT} fill={MUTED}>
          {t.sharedLine}
        </text>
      </Hot>
    </Figure>
  )
}
