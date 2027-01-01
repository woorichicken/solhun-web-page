// 홈 히어로의 제품 데모 영상 — 영상을 바꿀 때는 이 파일만 고친다.
//
// 지금 값: README 맨 위 시연과 같은 녹화(앱 v1.71.0, 가짜 프로젝트). 첫 화면 상자 비율(892:552)에 맞춰 두 배 화소로 낸 것이다.
// 다시 찍기: scripts/app-screenshots/readme-demo.mjs → readme-demo.sh 가 hero.mp4 · hero-poster.webp 를 함께 만든다.
//   public/videos/ 에 판 번호를 붙여 넣고(옛 파일이 캐시에 남지 않게) 아래 값을 바꾼다.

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
  src: "/videos/climanager-demo-1.71.mp4",
  poster: "/videos/climanager-demo-1.71-poster.webp",
  width: 1920,
  height: 1188,
  alt: "CLI Manager demo recorded with v1.71. Sessions from several projects sit in one sidebar. While a git log is open, two sessions ask for a person and the bell shows a count. The Inbox lists both requests next to the conversation. Go to session opens the one that wants a review, Review Diff shows its two changed files, and the first item of the release checklist is ticked off.",
  caption: "Two sessions ask for you while you work on something else. Open one from the Inbox, read its diff, and tick the item off.",
}
