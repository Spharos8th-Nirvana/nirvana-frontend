import "server-only";
import { cookies } from "next/headers";

/**
 * 로그인 토큰 쿠키.
 * 백엔드가 응답 본문으로 준 토큰을 Next 서버가 HttpOnly 쿠키에 보관합니다.
 * 브라우저 JavaScript는 이 쿠키를 읽을 수 없고, Next 서버만 읽어서 Gateway에 Bearer로 보냅니다.
 */

export const ACCESS_TOKEN_COOKIE = "nirvana_access_token";
export const REFRESH_TOKEN_COOKIE = "nirvana_refresh_token";

/** 백엔드 Refresh 토큰 유효 기간(14일)과 같게 둡니다. */
const REFRESH_TOKEN_MAX_AGE_SECONDS = 14 * 24 * 60 * 60;

/** Access 토큰이 끝나기 조금 전에 쿠키를 먼저 지워서, 다음 요청 때 proxy가 미리 재발급하게 합니다. */
const ACCESS_TOKEN_EARLY_EXPIRE_SECONDS = 60;

/** 로그인·재발급 응답의 토큰 2개 */
export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  /** Access 토큰 유효 시간(초) */
  expiresIn: number;
};

type TokenCookieOptions = {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
};

function cookieOptions(maxAge: number): TokenCookieOptions {
  return {
    httpOnly: true,
    // 로컬 개발(http)에서는 Secure를 끄고, 배포(https)에서만 켭니다.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

/** 쿠키 이름·값·옵션 목록. proxy처럼 응답(NextResponse)에 직접 쿠키를 넣는 곳에서도 같은 옵션을 쓰려고 나눴습니다. */
export function tokenCookieEntries(tokens: TokenPair) {
  const accessMaxAge = Math.max(tokens.expiresIn - ACCESS_TOKEN_EARLY_EXPIRE_SECONDS, 1);

  return [
    { name: ACCESS_TOKEN_COOKIE, value: tokens.accessToken, options: cookieOptions(accessMaxAge) },
    {
      name: REFRESH_TOKEN_COOKIE,
      value: tokens.refreshToken,
      options: cookieOptions(REFRESH_TOKEN_MAX_AGE_SECONDS),
    },
  ];
}

/** 토큰 2개를 쿠키에 저장. Server Action·Route Handler에서만 동작합니다. */
export async function saveTokenCookies(tokens: TokenPair) {
  const cookieStore = await cookies();
  for (const { name, value, options } of tokenCookieEntries(tokens)) {
    cookieStore.set(name, value, options);
  }
}

/** 토큰 쿠키 2개 삭제. Server Action·Route Handler에서만 동작합니다. */
export async function clearTokenCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
}

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_TOKEN_COOKIE)?.value;
}

/**
 * 지금 쿠키를 바꿀 수 있는 곳인지 확인합니다.
 * Server Component에서는 쿠키를 바꿀 수 없어서 set이 오류를 냅니다.
 * 이미 있는 Refresh 쿠키를 같은 값으로 다시 써 보는 것이라 결과는 바뀌지 않습니다.
 */
export async function canWriteTokenCookies(): Promise<boolean> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken) return false;

  try {
    cookieStore.set(
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      cookieOptions(REFRESH_TOKEN_MAX_AGE_SECONDS),
    );
    return true;
  } catch {
    return false;
  }
}
