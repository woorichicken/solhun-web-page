"use client"

// 「How a team of agents runs」 그림 세 장 — 손으로 그린 인라인 SVG. 타일 · 화살표가 그림 아래 설명(Point)의 단추다.
// 모양은 stack-diagram 스킬(구조도)과 같은 말투다(제보 90eea19f 3회차 — 사람: 「stack-diagram 의 디자인을 원했어」):
// 모눈 바탕 · 흰 아이콘 타일 + 굵은 이름 + 고정폭 역할 줄 · 묶음 상자(모서리 왼쪽 위에 이름) · 파란 선 = 주 흐름 · 회색 = 되돌아옴 · 점선 = 있을 때만.
// 폭 360 viewBox 로 그려 폰(390px)에서도 글자가 11px 아래로 줄지 않게 한다(그림 폭 324px → 12.5 가 11.25px).
// 글은 content.ts 에서 받는다 — 여기에는 좌표만 있다.
import type React from "react"
import type { Content } from "./content"
import { ICON_PATHS, type IconName } from "./icons"

// stack-diagram template.html 의 :root 토큰을 sRGB 로 옮긴 값
const PAPER = "#F8F9FB"
const GRID = "#E9ECF1"
const RULE = "#CDD3DC" // 타일 · 캔버스 테두리
const INK = "#1F2533"
const NEUTRAL = "#5A6272" // 회색 선 · 묶음 이름
const MUTED = "#626A7A" // 역할 줄 — 모눈 바탕 대비 5.2:1(작은 글자 4.5:1 이상, 리뷰 지적)
const ACCENT = "#2563EB" // 주 흐름 — 그림마다 한 길
const ACCENT_SOFT = "rgba(37,99,235,0.45)"
const ACCENT_TINT = "rgba(37,99,235,0.035)"
const ACTIVE_TILE = "#EEF3FE"
const ICON_INK = "#3D4660"
const MONO = "ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, monospace"
const SANS = "Geist, ui-sans-serif, system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif"
const VIEW_WIDTH = 360
const TILE = 44
const NAME_FONT = 13.5
// 가장 작은 글자 — 역할 줄 · 화살표 글. 폰 390 에서 11.25px
const SMALL_FONT = 12.5
// 화살표를 누르기 쉽게 — 보이는 선은 1.6px, 누르는 띠는 이만큼
const HIT_STROKE = 18

export type DiagramProps = { active: string | null; onSelect: (pointId: string) => void }

// 누를 수 있는 묶음 — 마우스 · 키보드(Enter · Space) 둘 다
// 포커스는 단추마다 「ring」 표시가 붙은 모양(타일 · 줄 · 묶음 테두리 · 화살표)을 파랗게 굵게 한다 — 타일이 없는 단추도 Tab 위치가 보이게
function Hot({ id, label, pressed, onSelect, children }: { id: string; label: string; pressed: boolean; onSelect: (id: string) => void; children: React.ReactNode }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      className="cursor-pointer outline-none hover:opacity-80 [&:focus-visible_.ring]:stroke-[#2563EB] [&:focus-visible_.ring]:[stroke-width:2.5px] [&:focus-visible_.ring-path]:[stroke-width:3px]"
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

function Icon({ name, x, y, size }: { name: IconName; x: number; y: number; size: number }) {
  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={ICON_INK}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      // 아이콘 모양은 icons.ts 의 고정 문자열뿐이다 — 사용자 입력이 들어가지 않는다
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  )
}

/** stack-diagram 의 노드 — 흰 타일(아이콘) 아래 굵은 이름, 그 아래 고정폭 역할 줄 */
function Node({ cx, top, icon, name, roles = [], dashed = false, active = false }: {
  cx: number
  top: number
  icon: IconName
  name: string
  roles?: string[]
  dashed?: boolean
  active?: boolean
}) {
  return (
    <>
      <rect
        className="tile ring"
        x={cx - TILE / 2}
        y={top}
        width={TILE}
        height={TILE}
        rx={9}
        fill={active ? ACTIVE_TILE : "#FFFFFF"}
        stroke={active ? ACCENT : RULE}
        strokeWidth={active ? 2 : 1}
        strokeDasharray={dashed && !active ? "4 3" : undefined}
      />
      <Icon name={icon} x={cx - 12} y={top + 10} size={24} />
      <text x={cx} y={top + TILE + 18} textAnchor="middle" fontSize={NAME_FONT} fontWeight={600} fill={INK} fontFamily={SANS} stroke={PAPER} strokeWidth={4} paintOrder="stroke">
        {name}
      </text>
      {roles.map((role, i) => (
        <text
          key={`${i}-${role}`}
          x={cx}
          y={top + TILE + 34 + i * 15}
          textAnchor="middle"
          fontSize={SMALL_FONT}
          fill={MUTED}
          fontFamily={MONO}
          stroke={PAPER}
          strokeWidth={4}
          paintOrder="stroke"
        >
          {role}
        </text>
      ))}
    </>
  )
}

/** 묶음 상자 — 이름은 안쪽 왼쪽 위(테두리를 끊지 않는다). solid = 한 곳에서 도는 것 · dashed = 있을 때만 */
function Group({ x, y, w, h, label, icon, logo, dashed = false, ring = false }: {
  x: number
  y: number
  w: number
  h: number
  label: string
  icon?: IconName
  logo?: string
  dashed?: boolean
  ring?: boolean
}) {
  return (
    <>
      <rect className={ring ? "ring" : undefined} x={x} y={y} width={w} height={h} rx={10} fill={ACCENT_TINT} stroke={dashed ? NEUTRAL : ACCENT_SOFT} strokeWidth={1.4} strokeDasharray={dashed ? "5 4" : undefined} />
      {logo ? <image href={logo} x={x + 12} y={y + 10} width={16} height={16} aria-hidden="true" /> : null}
      {icon ? <Icon name={icon} x={x + 12} y={y + 10} size={16} /> : null}
      <text x={x + 34} y={y + 23} fontSize={SMALL_FONT} fontWeight={600} fill={dashed ? NEUTRAL : ACCENT} fontFamily={SANS}>
        {label}
      </text>
    </>
  )
}

type Kind = "main" | "back" | "dash"
const EDGE: Record<Kind, { stroke: string; dash?: string }> = {
  main: { stroke: ACCENT },
  back: { stroke: NEUTRAL },
  dash: { stroke: NEUTRAL, dash: "4 5" },
}

/** 꺾인 화살표 — stack-diagram 처럼 가로 · 세로로만 */
function Edge({ marker, d, kind = "main", active = false, label, labelX, labelY, anchor = "start" }: {
  marker: string
  d: string
  kind?: Kind
  active?: boolean
  label?: string
  labelX?: number
  labelY?: number
  anchor?: "start" | "middle" | "end"
}) {
  const look = EDGE[kind]
  return (
    <>
      <path d={d} fill="none" stroke="transparent" strokeWidth={HIT_STROKE} />
      <path className="ring-path" d={d} fill="none" stroke={look.stroke} strokeWidth={active ? 2.8 : 1.6} strokeDasharray={look.dash} markerEnd={`url(#${marker}-${kind === "main" ? "main" : "back"})`} />
      {label ? (
        <text
          x={labelX}
          y={labelY}
          fontSize={SMALL_FONT}
          fill={kind === "main" ? ACCENT : NEUTRAL}
          fontWeight={active ? 700 : 500}
          textAnchor={anchor}
          fontFamily={SANS}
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

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {/* 화살촉은 선 색마다 하나 — context-stroke 는 크롬 SVG 마커에서 그려지지 않았다(헤드리스 실측) */}
      {(["main", "back"] as const).map((kind) => (
        <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={EDGE[kind].stroke} />
        </marker>
      ))}
      <pattern id={`${id}-grid`} width="12" height="12" patternUnits="userSpaceOnUse">
        <path d="M12 0 H0 V12" fill="none" stroke={GRID} strokeWidth={0.8} />
      </pattern>
    </defs>
  )
}

function Figure({ id, title, height, caption, legend, children }: {
  id: string
  title: string
  height: number
  caption: string
  legend?: Content["who"]["legend"]
  children: React.ReactNode
}) {
  return (
    <figure className="w-full flex flex-col items-center gap-2 m-0">
      {/* stack-diagram 의 캔버스 — 둥근 테두리 안에 모눈 바탕. 안쪽 여백을 두지 않아 폰에서 글자가 줄지 않게 한다 */}
      <div className="w-full max-w-[420px] overflow-hidden rounded-[10px] border border-[#CDD3DC] bg-[#F8F9FB]">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
          className="block w-full h-auto select-none"
          role="group"
          aria-labelledby={`${id}-title`}
          fontFamily={SANS}
        >
          <title id={`${id}-title`}>{title}</title>
          <Defs id={id} />
          <rect width={VIEW_WIDTH} height={height} fill={`url(#${id}-grid)`} />
          {children}
        </svg>
        {legend ? (
          <ul className="m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 border-t border-[#CDD3DC] bg-white px-3 py-2 font-mono text-[12px] text-[#5A6272]">
            {legend.map(([kind, name]) => (
              <li key={kind} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block w-6 border-t-2"
                  style={{ borderColor: EDGE[kind].stroke, borderTopStyle: kind === "dash" ? "dashed" : "solid" }}
                />
                {name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <figcaption className="text-[#605A57] text-sm font-sans text-center max-w-xl">{caption}</figcaption>
    </figure>
  )
}

function label(points: { id: string; label: string }[], id: string) {
  return points.find((p) => p.id === id)?.label ?? id
}

/** 누가 무엇을 — 사람 → 총괄 → 팀장 → 작업 세션. 일은 파란 길로 내려가고, 결정은 회색 길로 올라온다.
 *  총괄 · 팀장 · 작업 세션은 모두 CLI Manager 안의 세션이라 한 묶음 */
export function WhoDoesWhatDiagram({ t, active, onSelect }: DiagramProps & { t: Content["who"] }) {
  const m = "who"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const leadCx = [60, 180, 300]
  const YOU_TOP = 12
  // 요청 · 결정 글은 묶음 이름(왼쪽 위) 아래 줄에 둔다 — 같은 줄이면 영어에서 겹친다
  const CHIEF_TOP = 156
  const BUS_Y = 260
  const LEAD_TOP = 278
  const WORK_TOP = 388
  return (
    <Figure id="who" title={t.title} height={500} caption={t.caption} legend={t.legend}>
      <Group x={8} y={96} w={344} h={396} label="CLI Manager" logo="/docs/how-it-runs/climanager-mark.png" />
      <Hot id="you-chief" label={L("you-chief")} pressed={is("you-chief")} onSelect={onSelect}>
        <Edge marker={m} d={`M168 82 V${CHIEF_TOP - 6}`} label={t.request} labelX={160} labelY={144} anchor="end" active={is("you-chief")} />
        <Edge marker={m} kind="back" d={`M192 ${CHIEF_TOP - 6} V82`} label={t.decisions} labelX={200} labelY={144} active={is("you-chief")} />
        <Node cx={180} top={YOU_TOP} icon="user" name={t.you} active={is("you-chief")} />
      </Hot>
      <Hot id="chief-lead" label={L("chief-lead")} pressed={is("chief-lead")} onSelect={onSelect}>
        {/* 가운데 줄기는 한 번만 그린다 — 겹치면 화살촉이 두 번 찍힌다 */}
        {leadCx.map((cx) => (
          <Edge key={cx} marker={m} d={cx === 180 ? `M180 ${CHIEF_TOP + 84} V${LEAD_TOP - 6}` : `M180 ${CHIEF_TOP + 84} V${BUS_Y} H${cx} V${LEAD_TOP - 6}`} active={is("chief-lead")} />
        ))}
      </Hot>
      <Hot id="chief" label={L("chief")} pressed={is("chief")} onSelect={onSelect}>
        <Node cx={180} top={CHIEF_TOP} icon="chief" name={t.chief[0]} roles={[t.chief[1]]} active={is("chief")} />
      </Hot>
      <Hot id="lead-work" label={L("lead-work")} pressed={is("lead-work")} onSelect={onSelect}>
        {leadCx.map((cx) => (
          <Edge key={cx} marker={m} d={`M${cx} ${LEAD_TOP + 84} V${WORK_TOP - 6}`} active={is("lead-work")} />
        ))}
        {leadCx.map((cx) => (
          <Node key={`w${cx}`} cx={cx} top={WORK_TOP} icon="work" name={t.work} active={is("lead-work")} />
        ))}
      </Hot>
      <Hot id="lead" label={L("lead")} pressed={is("lead")} onSelect={onSelect}>
        {t.leads.map(([name, role], i) => (
          // 셋째 칸(「…영역마다 하나」)은 정해진 팀장이 아니라 늘어날 자리 — 점선 타일
          <Node key={i} cx={leadCx[i]} top={LEAD_TOP} icon="lead" name={name} roles={[role]} dashed={i === t.leads.length - 1} active={is("lead")} />
        ))}
      </Hot>
      <Hot id="report" label={L("report")} pressed={is("report")} onSelect={onSelect}>
        <rect className="ring" x={20} y={460} width={320} height={24} rx={6} fill="transparent" />
        <text x={180} y={477} textAnchor="middle" fontSize={SMALL_FONT} fill={is("report") ? INK : NEUTRAL} fontWeight={is("report") ? 700 : 500} fontFamily={SANS}>
          ↑ {t.footer}
        </text>
      </Hot>
    </Figure>
  )
}

/** 팀장 세션이 열릴 때 — 첫 프롬프트에는 경로만 들어가고 팀장이 파일을 직접 읽는다 */
export function LeadStartDiagram({ t, active, onSelect }: DiagramProps & { t: Content["start"] }) {
  const m = "start"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const rowIds = ["role-card", "common", "project", "brief", "guide"]
  const GROUP_TOP = 132
  const ROW_TOP = 170
  const ROW_STEP = 31
  const SESSION_TOP = 376
  return (
    <Figure id="start" title={t.title} height={470} caption={t.caption}>
      <Hot id="launcher" label={L("launcher")} pressed={is("launcher")} onSelect={onSelect}>
        <Edge marker={m} d={`M180 96 V${GROUP_TOP - 6}`} label={t.firstPrompt} labelX={190} labelY={118} active={is("launcher")} />
        <Node cx={180} top={12} icon="launcher" name={t.launcher} roles={["team-lead.mjs open <project>"]} active={is("launcher")} />
      </Hot>
      <Group x={8} y={GROUP_TOP} w={344} h={196} label={t.filesLabel} icon="folder" />
      {t.rows.map(([name, file], i) => {
        const y = ROW_TOP + i * ROW_STEP
        const id = rowIds[i]
        const optional = id === "guide" // 가이드가 있을 때만 붙는 칸 — 점선
        return (
          <Hot key={id} id={id} label={L(id)} pressed={is(id)} onSelect={onSelect}>
            <rect
              className="ring"
              x={16}
              y={y}
              width={328}
              height={26}
              rx={6}
              fill={is(id) ? ACTIVE_TILE : "#FFFFFF"}
              stroke={is(id) ? ACCENT : RULE}
              strokeWidth={is(id) ? 2 : 1}
              strokeDasharray={optional && !is(id) ? "4 3" : undefined}
            />
            <Icon name="file" x={22} y={y + 5} size={16} />
            <text x={44} y={y + 18} fontSize={13} fill={INK} fontWeight={600} fontFamily={SANS}>
              {name}
            </text>
            <text x={336} y={y + 18} fontSize={SMALL_FONT} fill={MUTED} textAnchor="end" fontFamily={MONO}>
              {file}
            </text>
          </Hot>
        )
      })}
      <Hot id="lead-session" label={L("lead-session")} pressed={is("lead-session")} onSelect={onSelect}>
        <Edge marker={m} d={`M180 ${GROUP_TOP + 196} V${SESSION_TOP - 6}`} label={t.reads} labelX={190} labelY={352} active={is("lead-session")} />
        <Node cx={180} top={SESSION_TOP} icon="lead" name={t.session[0]} roles={[t.session[1]]} active={is("lead-session")} />
      </Hot>
    </Figure>
  )
}

/** 팀장 가이드 한 바퀴 — 쌓기 → 승인 → 쓰기 → 고치기, 다음 회차가 다시 센다 */
export function GuideLoopDiagram({ t, active, onSelect }: DiagramProps & { t: Content["loop"] }) {
  const m = "loop"
  const is = (id: string) => active === id
  const L = (id: string) => label(t.points, id)
  const LEFT = 90
  const RIGHT = 270
  const TOP_ROW = 14
  const BOTTOM_ROW = 182
  const tileMid = (top: number) => top + TILE / 2
  return (
    <Figure id="loop" title={t.title} height={372} caption={t.caption}>
      <Edge marker={m} d={`M${LEFT + TILE / 2 + 6} ${tileMid(TOP_ROW)} H${RIGHT - TILE / 2 - 6}`} />
      <Edge marker={m} d={`M${RIGHT} ${TOP_ROW + 100} V${BOTTOM_ROW - 6}`} />
      <Edge marker={m} d={`M${RIGHT - TILE / 2 - 6} ${tileMid(BOTTOM_ROW)} H${LEFT + TILE / 2 + 6}`} />
      <Edge marker={m} kind="back" d={`M${LEFT} ${BOTTOM_ROW - 6} V${TOP_ROW + 100}`} label={t.next} labelX={LEFT + 10} labelY={150} />
      <Hot id="collect" label={L("collect")} pressed={is("collect")} onSelect={onSelect}>
        <Node cx={LEFT} top={TOP_ROW} icon="collect" name={t.collect[0]} roles={t.collect.slice(1)} active={is("collect")} />
      </Hot>
      <Hot id="approve" label={L("approve")} pressed={is("approve")} onSelect={onSelect}>
        <Node cx={RIGHT} top={TOP_ROW} icon="approve" name={t.approve[0]} roles={t.approve.slice(1)} active={is("approve")} />
      </Hot>
      <Hot id="use" label={L("use")} pressed={is("use")} onSelect={onSelect}>
        <Node cx={RIGHT} top={BOTTOM_ROW} icon="use" name={t.use[0]} roles={t.use.slice(1)} active={is("use")} />
      </Hot>
      <Hot id="fix" label={L("fix")} pressed={is("fix")} onSelect={onSelect}>
        <Node cx={LEFT} top={BOTTOM_ROW} icon="fix" name={t.fix[0]} roles={t.fix.slice(1)} active={is("fix")} />
      </Hot>
      <Hot id="shared" label={L("shared")} pressed={is("shared")} onSelect={onSelect}>
        <Group x={8} y={296} w={344} h={66} label={t.sharedTitle} icon="link" dashed ring />
        {is("shared") ? <rect x={8} y={296} width={344} height={66} rx={10} fill="none" stroke={ACCENT} strokeWidth={2} /> : null}
        <text x={20} y={346} fontSize={SMALL_FONT} fill={MUTED} fontFamily={MONO}>
          {t.sharedLine}
        </text>
      </Hot>
    </Figure>
  )
}
