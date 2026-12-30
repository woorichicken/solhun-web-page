// 홈 히어로의 제품 데모 영상 — 영상을 바꿀 때는 이 파일만 고친다.
//
// 지금 값: brand 저장소의 「AI Control API·오케스트레이터」 데모 r2(확대 최소화 — 2026-09-30 리뷰 반영)
//   + 커서만 움직이는 구간 4곳을 잘라낸 편집본(50.8초 → 37.3초, 2026-10-04 제보 7f4e7e07 — 근거 _review-solhun-web-fb-1003/video)
//   (brand-kit/videos/climanager-ai-orchestrator/exports/web/ — 사이트용 1280 본편·포스터·루프 3개)
// 새 판이 나오면 그 폴더 README 의 「사이트에서 쓸 파일」 표를 보고 public/videos/ 에 복사한 뒤 아래 값을 바꾼다.
// poster 는 영상의 한 프레임을 webp 로 뽑은 것(ffmpeg -ss <초> -frames:v 1) — 영상과 같이 바꾼다.

export interface DemoVideo {
  src: string
  poster: string
  width: number
  height: number
  /** 스크린리더·검색엔진용 설명 */
  alt: string
  /** 영상 아래 한 줄 설명 */
  caption: string
}

export const HERO_DEMO_VIDEO: DemoVideo = {
  src: "/videos/climanager-ai-orchestrator-1280.mp4",
  poster: "/videos/climanager-ai-orchestrator-poster.webp",
  width: 1280,
  height: 720,
  alt: "CLI Manager demo recorded with v1.10. A Claude Code session uses the climanager-session skill to open one Claude session per repository. The new sessions appear in green in the sidebar, work in parallel and report back in a table. The last scenes show a session menu and settings from that older version.",
  caption: "An agent opens one session per repository, and you watch each one work. Recorded with v1.10, so the menus and settings in it are older than today’s app.",
}
