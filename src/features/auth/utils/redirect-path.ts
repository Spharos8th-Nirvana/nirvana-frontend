/** 주소가 우리 사이트 안인지 판별할 때만 쓰는 가짜 기준 주소 */
const BASE_ORIGIN = "http://nirvana.local";

/**
 * 탈퇴 대기(WITHDRAWN_PENDING) 계정이 로그인하면 보내는 안내 화면.
 * 탈퇴 대기 계정은 Gateway에서 내 계정 조회·탈퇴 취소·로그아웃만 쓸 수 있습니다.
 */
export const WITHDRAWAL_PENDING_PATH = "/mypage/withdrawal";

/** 로그인 응답·내 계정의 status 중 탈퇴 대기 값 */
export const WITHDRAWN_PENDING_STATUS = "WITHDRAWN_PENDING";

/** 로그인이 필요한 화면 (이 주소와 그 아래 주소) */
const LOGIN_REQUIRED_PATHS = ["/mypage"];

/** 로그인 없이 들어오면 로그인 화면으로 보낼 주소인지 */
export function isLoginRequiredPath(pathname: string): boolean {
  return LOGIN_REQUIRED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * 로그인 뒤 돌아갈 주소(next)를 우리 사이트 안 주소로만 허용합니다. (Open Redirect 방지)
 * - "/"로 시작해야 하고 "//", "/\"로 시작하면 안 됩니다. (다른 사이트로 이동 가능)
 * - 로그인 화면과 그 아래 화면(SNS 로그인·비밀번호 찾기)은 허용하지 않습니다. (무한 반복 방지)
 * 허용하지 않으면 null을 돌려줍니다.
 */
export function getSafeRedirectPath(value: string | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(value, BASE_ORIGIN);
  } catch {
    return null;
  }

  // 탭·줄바꿈 등이 섞여 다른 사이트 주소로 바뀌는 경우까지 한 번 더 막습니다.
  if (
    url.origin !== BASE_ORIGIN ||
    url.pathname === "/login" ||
    url.pathname.startsWith("/login/")
  ) {
    return null;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
