# 앱 스크린샷 다시 찍기

`public/screenshots/*.webp` 10장(1920x1200)은 CLI Manager **데모 인스턴스**에서 찍는다 — 가짜 프로젝트(`/private/tmp/acme-shots`)·
별도 프로필·Control API 빈 포트(47861~)·Claude 계정 없음. 사용자 앱(47821)과 `~/.climanager` 는 건드리지 않고 창도 안 띄운다.

```bash
# CLImanger 를 먼저 빌드해 둔다(out/). 앱 버전이 Settings 바닥에 찍힌다.
cd ~/Downloads/CLImanger && heavy-run --short -- node ~/Downloads/solhun-web-page/scripts/app-screenshots/shots.mjs
SHOTS_OUT=/tmp/shots heavy-run --short -- node …/shots.mjs   # 저장소를 덮지 않고 받아 보기
```

- 찍은 뒤 10장을 눈으로 열어 실제 경로·사용자명·호스트·메일·토큰이 없는지 본다.
- `app/landing-page.tsx`·`components/documentation-section.tsx`·`app/gallery/page.tsx` 주석의 버전을 같이 고친다.
- 가이드(/docs/ai-control-api) 본문 사이 캡처 6장(1600x1000)은 `docs-shots.mjs` → `public/screenshots/docs/`.
  가짜 Claude 대화(lib.mjs `transcriptLines`)를 `resume:false` 로 잇고, Autocron 은 캡처 중 오지 않는 시각으로만 만든다 —
  아무 에이전트도 돌지 않는다. 데모 PATH 맨 앞의 `claude`·`codex` 는 가짜 스크립트다.
- v1.38 빌드로 찍을 때는 `CLIM_ROOT=<그 빌드의 checkout>` 을 준다(기본 `~/Downloads/CLImanger` 의 out/ 이 옛 빌드일 수 있다).
- 마지막 회차: 16장 모두 2026-12-31 v1.71.0.
- 사진은 맥의 화면 배율과 무관하게 2배로 찍는다(`lib.mjs` 의 `takePicture`). 12-30 회차는 1배율 모니터가 달린 june 에서 찍어 글자가 뭉갰다.
- 데모끼리는 dev 서버 포트 4317 을 같이 쓴다 — `shots.mjs` 와 `readme-demo.mjs` 는 동시에 돌리지 않는다.
- CLI Manager README 맨 위의 `docs/assets/demo.gif`: `readme-demo.mjs <빈 폴더>` 로 녹화하고 `readme-demo.sh <그 폴더>` 로 커서 · 키 이름 · 배경을 입힌다
  (climanager-demo 영상의 모양). 후처리에는 screenstudio-alternative-skill 과 Pillow 가 필요하다 — `SSALT` · `PYTHON` 으로 준다.
