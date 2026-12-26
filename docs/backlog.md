# 백로그 — 본론 밖에서 발견한 개선점

지금 고치지 않고 근거·트리거와 함께 적어 둔다. 고칠 때 이 줄을 지운다.

## AI Control API 가이드는 앱 계약을 손으로 따라간다 (2026-11-22, fb-1122)

- **근거**: `/docs/ai-control-api` 는 v1.11 기준에서 v1.36 까지 손으로 안 고쳐져 절 10개·엔드포인트 20여 개가 빠져 있었다(PR #14 에서 채움).
  `scripts/check-control-api-endpoints.mjs <CLImanger docs/architecture/control-api.md>` 가 method·path 집합만 센다 — 상세 문구는 안 본다. CI 가 없어 아무도 안 돌린다.
- **트리거**: CLImanger 릴리즈에서 control-api.md 가 바뀔 때.
- **안**: CLImanger `post-release.cjs` 끝에서 이 스크립트를 돌려 다르면 경고, 또는 이 저장소에 CI 한 줄.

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

## 새 판에서만 깨지는 시험을 릴리즈 당일에야 안다 (2026-12-26, changelog 그림 자동화)

- **근거**: 사이트맵 시험이 고정 자료에 없는 판의 그림을 늘 실패로 봤다. 1.63.0 으로만 연습해 못 봤고, 1.64.0 시험 그림을 사본에 넣고
  `scripts/verify-seo.sh` 를 돌려 찾았다(PR #49). 그대로였으면 `after-release.sh take` 가 새 판마다 멈췄다. 이 확인은 손으로만 한다.
- **트리거**: `tests/seo/` 나 changelog 페이지를 다음에 고칠 때.
- **안**: `verify-seo.sh` 가 1.63.0 그림을 복사해 가상의 다음 판(예: 99.0.0)을 만든 상태로도 같은 시험을 한 번 돈다(약 1분).

## 그림 게시가 GitHub 의 계산을 기다리지 않고 멈춘다 (2026-12-27, v1.64.0)

- **근거**: `after-release.sh publish` 가 PR #53 을 연 직후 `mergeStateStatus=UNKNOWN` 을 받아 `land check` 2 로 읽고 `EXIT=1` 로 끝났다.
  35초 뒤 CLEAN 이 됐고, 같은 명령을 다시 돌리니 `PUBLISHED` 가 나왔다. 그림과 PR 은 그대로여서 잃은 것은 없다.
- **트리거**: 다음 판의 그림을 올리기 전.
- **안**: `land.log` 의 까닭이 `UNKNOWN` 이면 4(기다림)와 같이 다시 본다. 다른 2 는 지금처럼 멈춘다.
