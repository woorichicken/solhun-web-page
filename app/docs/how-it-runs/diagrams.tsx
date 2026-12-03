"use client"

// 「How a team of agents runs」 그림 세 장 — 손으로 그린 인라인 SVG. 상자 · 화살표가 그림 아래 설명(Point)의 단추다.
// 폭 360 viewBox 로 그려 폰(390px)에서도 글자가 11px 아래로 줄지 않게 한다(실측 11.9px). 데스크톱은 최대 520px.
// 글은 content.ts 에서 받는다 — 여기에는 좌표만 있다.
import type React from "react"
import type { Content } from "./content"

// 색 · 선은 diagram-design 스킬(eli5 의 도해) 편집 스킨을 사이트 색에 맞춘 것 — 선 1px · 모서리 6 · 강조색은 그림마다 한 곳(제보 90eea19f)
const INK = "#37322F"
const MUTED = "#605A57"
const LINE = "rgba(55,50,47,0.35)"
const ACTIVE_FILL = "#EAE4DE"
const PAPER = "#F7F5F3" // 페이지 바탕 — 화살표 글 밑에 깔아 선이 글자를 가로지르지 않게
const ACCENT = "#C2410C" // 사이트의 메모 점과 같은 색 — 초점 하나에만
const ACCENT_TINT = "rgba(194,65,12,0.07)"
const STORE_FILL = "rgba(55,50,47,0.05)"
const INPUT_FILL = "rgba(96,90,87,0.10)"
const VIEW_WIDTH = 360
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace"
// 가장 작은 글자 — 실제 페이지 틀 안에서 그림 폭이 326px(폰 390)라 12 는 10.9px 로 줄었다. 12.5 → 11.3px
const SMALL_FONT = 12.5
// 화살표 글은 고정폭이 아니다 — 한글을 고정폭으로 그리면 낱말 사이가 벌어진다(diagram-design 은 mono 지만 영어 기준)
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

type BoxKind = "step" | "focal" | "input" | "store"
const BOX_STYLE: Record<BoxKind, { fill: string; stroke: string; width: number }> = {
  step: { fill: "#FFFFFF", stroke: INK, width: 1 },
  focal: { fill: ACCENT_TINT, stroke: ACCENT, width: 1.2 },
  input: { fill: INPUT_FILL, stroke: LINE, width: 1 },
  store: { fill: STORE_FILL, stroke: LINE, width: 0.8 },
}

function Box({ x, y, w, h, lines, fill, kind = "step", dashed = false, mono = false, active = false }: {
  x: number
  y: number
  w: number
  h: number
  lines: string[]
  fill?: string
  kind?: BoxKind
  dashed?: boolean
  mono?: boolean
  active?: boolean
}) {
  const lineGap = 17
  const top = y + h / 2 - ((lines.length - 1) * lineGap) / 2 + 5
  const look = BOX_STYLE[kind]
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={active ? ACTIVE_FILL : (fill ?? look.fill)}
        stroke={active ? INK : dashed ? LINE : look.stroke}
        strokeWidth={active ? 2 : look.width}
        strokeDasharray={dashed ? "4 3" : undefined}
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

function Arrow({ marker, x1, y1, x2, y2, active = false, label, labelX, labelY, anchor = "start" }: {
  marker: string
  anchor?: "start" | "end"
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
        <text
          x={labelX ?? x1 + 8}
          y={labelY ?? (y1 + y2) / 2 + 4}
          fontSize={SMALL_FONT}
          fill={active ? INK : MUTED}
          fontWeight={active ? 600 : 400}
          textAnchor={anchor}
          stroke={PAPER}
          strokeWidth={4}
          paintOrder="stroke"
        >
          {label}
        </text>
      ) : null}
    </>
  )
}

function Elbow({ marker, d, active = false }: { marker: string; d: string; active?: boolean }) {
  return (
    <>
      <path d={d} fill="none" stroke="transparent" strokeWidth={HIT_STROKE} />
      <path d={d} fill="none" stroke={active ? INK : LINE} strokeWidth={active ? 2.5 : 1.5} markerEnd={`url(#${marker})`} />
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

/** 누가 무엇을 — 사람 → 총괄 → 팀장 → 작업 세션, 보고는 거꾸로 올라온다.
 *  diagram-design 트리: 뿌리 위 · 꺾인 연결선(버스) · 초점(총괄) 하나만 강조색 · 작업 세션은 끝칸(옅은 칠 · 가는 선) */
export function WhoDoesWhatDiagram({ t, active, onSelect }: DiagramProps & { t: Content["who"] }) {
  const m = "who-arrow"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const LEAD_W = 112
  const leadCx = [60, 180, 300]
  const CHIEF_BOTTOM = 152
  const BUS_Y = 166
  const LEAD_Y = 188
  const LEAD_H = 52
  const WORK_Y = 264
  return (
    <Figure id="who" title={t.title} height={340} caption={t.caption}>
      <defs>
        <ArrowHead id={m} />
      </defs>
      <Hot id="you-chief" label={L("you-chief")} onSelect={onSelect}>
        <Box x={120} y={8} w={120} h={40} lines={[t.you]} kind="input" active={is("you-chief")} />
        <Arrow marker={m} x1={160} y1={50} x2={160} y2={94} label={t.request} labelX={152} labelY={76} anchor="end" active={is("you-chief")} />
        <Arrow marker={m} x1={200} y1={94} x2={200} y2={50} label={t.decisions} labelX={208} labelY={76} active={is("you-chief")} />
      </Hot>
      <Hot id="chief" label={L("chief")} onSelect={onSelect}>
        <Box x={56} y={96} w={248} h={56} lines={t.chief} kind="focal" active={is("chief")} />
      </Hot>
      <Hot id="chief-lead" label={L("chief-lead")} onSelect={onSelect}>
        {/* 가운데 줄기는 한 번만 그린다 — 반투명 선이 겹치면 진해진다 */}
        {leadCx.map((cx) => (
          <Elbow key={cx} marker={m} d={cx === 180 ? `M180 ${CHIEF_BOTTOM} V${LEAD_Y - 2}` : `M180 ${BUS_Y} H${cx} V${LEAD_Y - 2}`} active={is("chief-lead")} />
        ))}
      </Hot>
      <Hot id="lead" label={L("lead")} onSelect={onSelect}>
        {t.leads.map((lines, i) => (
          // 셋째 칸(「…영역마다 하나」)은 정해진 팀장이 아니라 늘어날 자리 — 점선
          <Box key={i} x={leadCx[i] - LEAD_W / 2} y={LEAD_Y} w={LEAD_W} h={LEAD_H} lines={lines} dashed={i === t.leads.length - 1} active={is("lead")} />
        ))}
      </Hot>
      <Hot id="lead-work" label={L("lead-work")} onSelect={onSelect}>
        {leadCx.map((cx) => (
          <Arrow key={cx} marker={m} x1={cx} y1={LEAD_Y + LEAD_H} x2={cx} y2={WORK_Y - 2} active={is("lead-work")} />
        ))}
        {leadCx.map((cx) => (
          <Box key={`w${cx}`} x={cx - LEAD_W / 2} y={WORK_Y} w={LEAD_W} h={40} lines={[t.work]} kind="store" active={is("lead-work")} />
        ))}
      </Hot>
      <Hot id="report" label={L("report")} onSelect={onSelect}>
        <rect x={20} y={312} width={320} height={24} fill="transparent" />
        <text x={180} y={328} textAnchor="middle" fontSize={SMALL_FONT} fill={is("report") ? INK : MUTED} fontWeight={is("report") ? 600 : 400}>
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
      <rect x={8} y={100} width={344} height={176} rx={8} fill={STORE_FILL} stroke={LINE} strokeWidth={0.8} />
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
        <Box x={192} y={8} w={160} h={78} lines={t.approve} kind="input" active={is("approve")} />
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
