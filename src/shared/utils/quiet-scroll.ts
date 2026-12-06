/**
 * "조용한 스크롤": 화면이 스스로 스크롤 위치를 맞출 때(사용자가 스크롤한 게 아닐 때)
 * 헤더가 그걸 "위로 스크롤"로 착각해 내려오지 않게 잠깐 표시해 두는 깃발입니다.
 *
 * 사용 예 (커뮤니티 윗글·아랫글 이동):
 *   startQuietScroll();      // 이동 직전
 *   window.scrollTo(...);    // 위치 맞추기
 *   endQuietScrollSoon();    // 잠시 뒤 해제
 *
 * SiteHeader 는 isQuietScroll() 이면 숨김/표시를 바꾸지 않습니다.
 */

const ATTR = "data-quiet-scroll";
let timer: ReturnType<typeof setTimeout> | null = null;

export function startQuietScroll() {
  if (timer) clearTimeout(timer);
  document.documentElement.setAttribute(ATTR, "");
}

export function endQuietScrollSoon(delayMs = 200) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => document.documentElement.removeAttribute(ATTR), delayMs);
}

export function isQuietScroll() {
  return document.documentElement.hasAttribute(ATTR);
}
