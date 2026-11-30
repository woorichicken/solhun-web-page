// 「How a team of agents runs」 가이드의 그림 세 장 — 손으로 그린 인라인 SVG(라이브러리 없음).
// 폭 360 viewBox 로 그려 폰(390px)에서도 글자가 11px 아래로 줄지 않게 한다. 데스크톱은 최대 520px 로만 키운다.
import type React from "react"

const INK = "#37322F"
const MUTED = "#605A57"
const LINE = "rgba(55,50,47,0.35)"
const SOFT = "#F5F5F4"
const VIEW_WIDTH = 360

type BoxProps = {
  x: number
  y: number
  w: number
  h: number
  lines: string[]
  fill?: string
  dashed?: boolean
  mono?: boolean
}

// 상자 한 칸 — 첫 줄은 굵게, 나머지는 흐린 색
function Box({ x, y, w, h, lines, fill = "#FFFFFF", dashed = false, mono = false }: BoxProps) {
  const lineGap = 17
  const top = y + h / 2 - ((lines.length - 1) * lineGap) / 2 + 5
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={LINE} strokeDasharray={dashed ? "5 4" : undefined} />
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + w / 2}
          y={top + i * lineGap}
          textAnchor="middle"
          fontSize={i === 0 ? 14 : 12.5}
          fontWeight={i === 0 ? 600 : 400}
          fill={i === 0 ? INK : MUTED}
          fontFamily={mono && i > 0 ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit"}
        >
          {line}
        </text>
      ))}
    </g>
  )
}

function Arrow({ id, x1, y1, x2, y2, label, labelX, labelY }: {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  label?: string
  labelX?: number
  labelY?: number
}) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={LINE} strokeWidth={1.5} markerEnd={`url(#${id})`} />
      {label ? (
        <text x={labelX ?? x1 + 8} y={labelY ?? (y1 + y2) / 2 + 4} fontSize={12} fill={MUTED}>
          {label}
        </text>
      ) : null}
    </g>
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
    <figure className="w-full flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        className="w-full max-w-[520px] h-auto"
        role="img"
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

/** 누가 무엇을 — 사람 → 총괄 → 팀장 → 작업 세션, 보고는 거꾸로 올라온다 */
export function WhoDoesWhatDiagram() {
  const a = "who-arrow"
  return (
    <Figure
      id="who"
      title="You talk to one chief session; the chief hands work to lead sessions, and leads open work sessions"
      height={370}
      caption="Work goes down, report cards come back up. Only you make decisions; the chief collects them in one place."
    >
      <defs>
        <ArrowHead id={a} />
      </defs>
      <Box x={110} y={8} w={140} h={44} lines={["You"]} fill={SOFT} />
      <Arrow id={a} x1={150} y1={54} x2={150} y2={96} label="a request" labelX={60} labelY={80} />
      <Arrow id={a} x1={210} y1={96} x2={210} y2={54} label="decisions" labelX={218} labelY={80} />
      <Box x={60} y={98} w={240} h={58} lines={["Chief session", "reads the HQ folder · splits work"]} />
      <Arrow id={a} x1={120} y1={158} x2={62} y2={200} />
      <Arrow id={a} x1={180} y1={158} x2={180} y2={200} />
      <Arrow id={a} x1={240} y1={158} x2={298} y2={200} />
      <Box x={8} y={202} w={108} h={58} lines={["Lead", "content"]} />
      <Box x={126} y={202} w={108} h={58} lines={["Lead", "product"]} />
      <Box x={244} y={202} w={108} h={58} lines={["Lead", "…one per domain"]} />
      <Arrow id={a} x1={62} y1={262} x2={62} y2={300} />
      <Arrow id={a} x1={180} y1={262} x2={180} y2={300} />
      <Arrow id={a} x1={298} y1={262} x2={298} y2={300} />
      <Box x={8} y={302} w={108} h={44} lines={["Work sessions"]} fill={SOFT} />
      <Box x={126} y={302} w={108} h={44} lines={["Work sessions"]} fill={SOFT} />
      <Box x={244} y={302} w={108} h={44} lines={["Work sessions"]} fill={SOFT} />
      <text x={180} y={364} textAnchor="middle" fontSize={12} fill={MUTED}>
        each one writes a report card when it is done
      </text>
    </Figure>
  )
}

/** 팀장 세션이 열릴 때 — 첫 프롬프트에는 경로만 들어가고 팀장이 파일을 직접 읽는다 */
export function LeadStartDiagram() {
  const a = "start-arrow"
  const rows = [
    ["①", "role card", "roles/team-lead.md"],
    ["②", "common rules", "<batch>/briefs/COMMON.md"],
    ["③", "project page", "projects/<project>.md"],
    ["④", "this brief", "<batch>/briefs/<brief>.md"],
    ["⑤", "lead guide", "flows/팀장/<lead>.md"],
  ]
  return (
    <Figure
      id="start"
      title="The launcher's first prompt lists five file paths; the lead session opens and reads each file"
      height={384}
      caption="The prompt carries paths, not contents. Step ⑤ is planned: it is added only when that lead has a guide."
    >
      <defs>
        <ArrowHead id={a} />
      </defs>
      <Box x={40} y={8} w={280} h={52} lines={["Launcher", "team-lead.mjs open <project>"]} mono />
      <Arrow id={a} x1={180} y1={62} x2={180} y2={98} label="first prompt — paths only" labelX={190} labelY={84} />
      <rect x={8} y={100} width={344} height={176} rx={8} fill={SOFT} stroke={LINE} />
      {rows.map(([n, name, file], i) => {
        const y = 128 + i * 32
        const planned = n === "⑤"
        return (
          <g key={n}>
            {planned ? (
              <rect x={14} y={y - 20} width={332} height={30} rx={6} fill="#FFFFFF" stroke={LINE} strokeDasharray="5 4" />
            ) : null}
            <text x={24} y={y} fontSize={14} fill={INK} fontWeight={600}>
              {n} {name}
            </text>
            <text x={340} y={y} fontSize={12} fill={MUTED} textAnchor="end" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
              {file}
            </text>
          </g>
        )
      })}
      <Arrow id={a} x1={180} y1={278} x2={180} y2={314} label="opens and reads each file" labelX={190} labelY={300} />
      <Box x={40} y={316} w={280} h={58} lines={["Lead session", "rereads its guide after compaction"]} />
    </Figure>
  )
}

/** 팀장 가이드 한 바퀴 — 쌓기 → 승인 → 쓰기 → 고치기, 다음 회차가 다시 센다 */
export function GuideLoopDiagram() {
  const a = "loop-arrow"
  return (
    <Figure
      id="loop"
      title="A lead guide goes round: collected from records, approved by you, used by the lead, fixed when something goes wrong"
      height={330}
      caption="If the same flow shows up in a second lead's guide, it moves to a shared card and both guides keep a link."
    >
      <defs>
        <ArrowHead id={a} />
      </defs>
      <Box x={8} y={8} w={160} h={78} lines={["① Collect", "housekeeping round", "counts the records"]} />
      <Box x={192} y={8} w={160} h={78} lines={["② Approve", "you say yes;", "the chief moves it"]} fill={SOFT} />
      <Box x={192} y={154} w={160} h={78} lines={["③ Use", "the lead reads it", "before a flow starts"]} />
      <Box x={8} y={154} w={160} h={78} lines={["④ Fix", "a new mistake becomes", "one pitfall line"]} />
      <Arrow id={a} x1={170} y1={47} x2={190} y2={47} />
      <Arrow id={a} x1={272} y1={88} x2={272} y2={152} />
      <Arrow id={a} x1={190} y1={193} x2={170} y2={193} />
      <Arrow id={a} x1={88} y1={152} x2={88} y2={88} label="next round" labelX={96} labelY={124} />
      <rect x={8} y={256} width={344} height={62} rx={8} fill="#FFFFFF" stroke={LINE} strokeDasharray="5 4" />
      <text x={180} y={281} textAnchor="middle" fontSize={13} fill={INK} fontWeight={600}>
        Same flow in two guides?
      </text>
      <text x={180} y={302} textAnchor="middle" fontSize={12.5} fill={MUTED}>
        → one shared card · both guides keep a link
      </text>
    </Figure>
  )
}
