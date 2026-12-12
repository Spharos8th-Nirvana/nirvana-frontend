/** 로그인 뒤 다시 돌아오면 어색한 화면 (로그인·회원가입·결제 결과). 이 화면들에서는 홈으로 갑니다. */
const NO_RETURN_PATH_PREFIXES = ["/login", "/signup", "/payments"];

/**
 * 로그인 화면 주소. 로그인을 마치면 next(지금 보던 화면)로 돌아옵니다.
 * 예: buildLoginHref("/programs/1/booking?schedule=a&adults=2&youth=0")
 *   → /login?next=%2Fprograms%2F1%2Fbooking%3Fschedule%3Da%26adults%3D2%26youth%3D0
 * 우리 사이트 주소인지는 받는 쪽(로그인 화면)이 다시 검사합니다.
 */
export function buildLoginHref(next?: string): string {
  if (!next || next === "/") {
    return "/login";
  }

  const pathname = next.split(/[?#]/)[0];
  const noReturn = NO_RETURN_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return noReturn ? "/login" : `/login?next=${encodeURIComponent(next)}`;
}
