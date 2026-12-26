# 백로그 — 본론 밖에서 발견한 개선점

지금 고치지 않고 근거·트리거와 함께 적어 둔다. 고칠 때 이 줄을 지운다.

## AI Control API 가이드 대조가 릴리즈 절차에 아직 없다 (2026-11-22, fb-1122 · 2026-12-26 갱신)

- **근거**: 이 페이지는 두 번 밀렸다 — v1.11→v1.36(PR #14), v1.42→v1.64(site-docs-1226: 경로 78개·MCP 도구 65개 빠짐).
  이제 `node scripts/check-control-api.mjs --ref v<버전>` 이 앱 코드에서 모든 경로(PATCH 포함)와 MCP 도구 이름을 읽어 대조한다
  (빠지면 종료 1, 못 읽으면 2). 문장이 맞는지는 보지 않는다. CI 가 없어 부르는 사람이 있어야 돈다.
- **트리거**: CLImanger 릴리즈마다(태그가 생긴 직후).
- **안**: 릴리즈 절차에 위 한 줄을 넣는다(앱 저장소 쪽 일). 넣으면 이 항목을 지운다.

## changelog 노트 언어를 아무도 검사하지 않는다 (2026-10-03, feedback-cycle)

- **근거**: 운영 `changelogs` 의 v1.12.1 행만 한국어로 들어갔다(제보 82cb4ecd). v1.12.0~v1.7.0 은 영어.
  `CLImanger/scripts/post-release.cjs` 의 `insertChangelog` 는 노트 JSON 을 그대로 INSERT 하고 언어를 보지 않는다.
- **트리거**: 다음 릴리즈 전, 또는 같은 제보가 다시 올 때.
- **안**: `insertChangelog` 에서 title·description·items 에 한글(U+AC00–D7A3)이 있으면 `fail` — 두 저장소 중 CLImanger 쪽 변경.
- **경과**: v1.12.2(2026-10-03)도 한국어로 들어와 재발 확인. v1.12.1(id 45)·v1.12.2(id 46) 두 행을 영어로 UPDATE 했다
  (2026-10-03·04, 사용자 승인, 바꾸기 전 행은 `_review-solhun-web-fb-1003/backup-changelog-v1.12.{1,2}.json`). 한글 남은 행 0.
  v1.12.3(2026-10-06)도 한국어로 들어갔다 — 세 번째. 배포 직후 영어로 UPDATE(id 47, 백업은 그 세션 scratchpad). 게이트가 없으면 계속 반복된다.
  2026-11-22 재측정: 66건 중 **20건**(id 53~72, v1.15.0~v1.32.0)이 한국어다 — 3주 치 릴리즈가 영어 /changelog 에 한국어로 나간다.
  홈 「Recently shipped」는 이제 이 테이블을 읽어서 한국어 행을 건너뛴다(`lib/recent-releases.ts`). 행을 영어로 고치는 건 운영 데이터라 사람 결정.

## 다운로드 링크가 세 파일에 복제돼 있다 (2026-10-02, feedback-cycle)

- **근거**: `DOWNLOAD_URLS` 가 `app/page.tsx` · `components/site-header.tsx` · `components/cta-section.tsx`
  에 각각 있고, 드롭다운 마크업도 세 벌이다. 제보 81b30b71(버전 표시) 하나에 세 파일을 똑같이 고쳤다.
  릴리즈 스크립트 `CLImanger/scripts/post-release.cjs` 도 `SITE_LINK_FILES` 세 개를 문자열 치환한다.
- **트리거**: 다운로드 메뉴를 한 번 더 고치게 될 때, 또는 Windows/Linux 빌드가 추가될 때.
- **안**: `lib/download.ts` 하나로 모으고 `SITE_LINK_FILES` 를 그 파일 하나로 줄인다(두 저장소 동시 변경).

## ~~원격 주소가 옛 소유자를 가리킨다~~ — 해결 (2026-10-02)

- `origin` 을 `https://github.com/woorichicken/solhun-web-page.git` 로 바꿨다(fetch 확인). 이후 제보 코멘트의 커밋 URL 도 새 주소로 나간다.

## 자동 검증이 타입체크·빌드뿐이다 (2026-10-02)

- **근거**: E2E·유닛·pre-push 훅이 없다. 이번 사이클의 화면 검증은 전부 수동 캡처였다.
- **트리거**: 같은 화면 회귀 제보가 다시 들어올 때.
- **안**: 홈·헤더 다운로드 메뉴·CTA 를 여는 Playwright 스모크 1개(1350/390px).
