import { NextResponse, type NextRequest } from "next/server";
import { isLoginRequiredPath } from "@/features/auth/utils/redirect-path";
import { requestTokenRefresh } from "@/lib/api/server-api-client";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  tokenCookieEntries,
} from "@/lib/auth/auth-cookies";

/**
 * 화면을 그리기 전에 로그인 토큰을 미리 재발급합니다.
 * Server Component는 쿠키를 바꿀 수 없어서, 쿠키를 바꿀 수 있는 이곳에서 먼저 처리합니다.
 * - Access 쿠키가 없고 Refresh 쿠키만 있으면 → 재발급해서 쿠키 2개를 새로 저장
 * - 재발급이 거절되면(401) → 쿠키 2개 삭제 (로그인 전 상태)
 * - 서버 장애 등 그 밖의 오류 → 쿠키를 그대로 두고 화면을 그림
 * 로그인이 필요한 화면(마이페이지)에 로그인 없이 들어오면 로그인 화면으로 보냅니다.
 * - 로그인 뒤 돌아올 수 있게 원래 주소를 ?next=로 붙입니다.
 */
export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  // 화면을 여는 요청(GET)만 보냅니다. 저장 같은 요청은 각 Server Action이 로그인을 확인합니다.
  const loginRequired = request.method === "GET" && isLoginRequiredPath(request.nextUrl.pathname);

  if (accessToken) {
    return NextResponse.next();
  }
  if (!refreshToken) {
    return loginRequired ? redirectToLogin(request) : NextResponse.next();
  }

  let tokens;
  try {
    tokens = await requestTokenRefresh(refreshToken);
  } catch {
    return NextResponse.next();
  }

  if (!tokens) {
    if (loginRequired) {
      const response = redirectToLogin(request);
      response.cookies.delete(REFRESH_TOKEN_COOKIE);
      return response;
    }

    request.cookies.delete(REFRESH_TOKEN_COOKIE);
    const response = NextResponse.next({ request });
    response.cookies.delete(REFRESH_TOKEN_COOKIE);
    return response;
  }

  const entries = tokenCookieEntries(tokens);

  // 이번 요청의 화면도 새 토큰으로 그리도록 요청 쪽 쿠키를 바꾸고,
  // 브라우저에도 저장하도록 응답 쪽 쿠키를 바꿉니다.
  for (const { name, value } of entries) {
    request.cookies.set(name, value);
  }
  const response = NextResponse.next({ request });
  for (const { name, value, options } of entries) {
    response.cookies.set(name, value, options);
  }
  return response;
}

/** 로그인 화면으로 보냅니다. 예: /mypage/profile → /login?next=%2Fmypage%2Fprofile */
function redirectToLogin(request: NextRequest) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // 정적 파일·이미지·파비콘처럼 화면이 아닌 요청은 건너뜁니다.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
