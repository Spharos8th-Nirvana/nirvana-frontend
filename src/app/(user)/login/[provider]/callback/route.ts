import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requestSocialCallback } from "@/features/auth/api/social-login-api";
import type { SocialLoginError } from "@/features/auth/types/social";
import {
  WITHDRAWAL_PENDING_PATH,
  WITHDRAWN_PENDING_STATUS,
} from "@/features/auth/utils/redirect-path";
import { isSocialProvider } from "@/features/auth/utils/social-login";
import { ApiError } from "@/lib/api/server-api-client";
import { saveTokenCookies } from "@/lib/auth/auth-cookies";
import { saveSocialSignupCookie, takeSocialLoginCookie } from "@/lib/auth/social-cookies";

type RouteContext = {
  params: Promise<{ provider: string }>;
};

const callbackQuerySchema = z.object({
  code: z.string().min(1).max(4096),
  state: z.uuid(),
});

/** 백엔드 오류 → 로그인 화면 안내 종류 */
function toSocialLoginError(error: unknown): SocialLoginError {
  if (error instanceof ApiError) {
    if (error.code === "ACCOUNT_SUSPENDED") return "suspended";
    if (error.status === 503) return "unavailable";
  }
  return "failed";
}

function redirectToLogin(request: NextRequest, reason: SocialLoginError) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("socialError", reason);
  return NextResponse.redirect(loginUrl);
}

/**
 * SNS 로그인 콜백: 제공자가 /login/kakao/callback?code=…&state=… 로 돌려보냅니다.
 * 시작할 때 보관한 검증값과 함께 백엔드에 보내고,
 * - 기존 회원 → 토큰 2개를 HttpOnly 쿠키에 저장하고 원래 주소로
 * - 처음 온 사람 → 가입 증빙을 HttpOnly 쿠키에 저장하고 SNS 가입 화면으로
 * code·state·토큰은 화면이나 로그에 남기지 않습니다.
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  const { provider } = await params;
  const loginCookie = await takeSocialLoginCookie();

  if (!isSocialProvider(provider) || !loginCookie || loginCookie.provider !== provider) {
    return redirectToLogin(request, "failed");
  }

  // 제공자 화면에서 취소하면 code 대신 error가 옵니다.
  if (request.nextUrl.searchParams.has("error")) {
    return redirectToLogin(request, "cancelled");
  }

  const query = callbackQuerySchema.safeParse({
    code: request.nextUrl.searchParams.get("code"),
    state: request.nextUrl.searchParams.get("state"),
  });
  if (!query.success) {
    return redirectToLogin(request, "failed");
  }

  try {
    const result = await requestSocialCallback(provider, {
      ...query.data,
      browserVerifier: loginCookie.browserVerifier,
    });

    if ("accessToken" in result) {
      await saveTokenCookies(result);
      // 탈퇴 대기 계정은 다른 기능을 쓸 수 없어서 탈퇴 대기 안내 화면으로 보냅니다.
      const nextPath =
        result.status === WITHDRAWN_PENDING_STATUS ? WITHDRAWAL_PENDING_PATH : loginCookie.next;
      return NextResponse.redirect(new URL(nextPath, request.url));
    }

    await saveSocialSignupCookie({
      provider,
      socialSignupToken: result.socialSignupToken,
      email: result.email ?? null,
    });
    return NextResponse.redirect(new URL("/signup/social", request.url));
  } catch (error) {
    // 서버 터미널에만 남깁니다. (code·state·토큰은 남기지 않음)
    console.error(
      "[auth] SNS 로그인 콜백을 처리하지 못했습니다.",
      provider,
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return redirectToLogin(request, toSocialLoginError(error));
  }
}
