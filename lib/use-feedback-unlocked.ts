'use client';
// 「피드백 버튼이 켜진 브라우저인가」 — 관리자에게만 보일 도구(예: how-it-runs 의 메모 · 복사)를 같은 관문으로 가린다.
// 판정은 FeedbackGate 와 같다: 허용 호스트에서 dev 호스트(localhost)면 켜짐, 아니면 비밀번호를 맞혀 저장된 표시가 있을 때만.
// 관문 상수(lib/feedback-gate.ts)는 읽기만 한다 — 그 파일은 feedback-ui-bootstrap 의 url-gate.mjs 가 쓴다.
import { useEffect, useState } from 'react';
import { FEEDBACK_PASSWORD_HASH, isDevFeedbackHost, isFeedbackHost, UNLOCK_STORAGE_KEY } from './feedback-gate';

// 같은 탭에서 관문을 열고 닫아도 storage 이벤트가 안 온다(그 이벤트는 다른 탭에만 간다) — 이 간격으로 다시 읽는다
const RECHECK_MS = 1500;

function readUnlocked(): boolean {
  if (!isFeedbackHost(location.hostname)) return false;
  if (isDevFeedbackHost(location.hostname)) return true;
  try {
    return localStorage.getItem(UNLOCK_STORAGE_KEY) === FEEDBACK_PASSWORD_HASH;
  } catch {
    return false;
  }
}

/** 서버 렌더와 첫 화면은 false — 관리자 도구가 일반 방문자에게 번쩍 보이지 않게 */
export function useFeedbackUnlocked(): boolean {
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    const check = () => setUnlocked(readUnlocked());
    check();
    if (!isFeedbackHost(location.hostname) || isDevFeedbackHost(location.hostname)) return;
    window.addEventListener('storage', check);
    const timer = window.setInterval(check, RECHECK_MS);
    return () => {
      window.removeEventListener('storage', check);
      window.clearInterval(timer);
    };
  }, []);
  return unlocked;
}
