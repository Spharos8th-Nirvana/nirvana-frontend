import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSocialAuthorizeUrl } from "@/features/auth/api/social-login-api";
import { getSafeRedirectPath } from "@/features/auth/utils/redirect-path";
import { isSocialProvider } from "@/features/auth/utils/social-login";
import { saveSocialLoginCookie } from "@/lib/auth/social-cookies";

type RouteContext = {
  params: Promise<{ provider: string }>;
};

/**
 * SNS 로그인 시작: /login/kakao?next=/community
 * 1. 검증값(browserVerifier)을 만들어 HttpOnly 쿠키에 보관합니다.
 * 2. 검증값의 SHA-256(browserChallenge)만 백엔드에 보내고, 받은 제공자 로그인 주소로 보냅니다.
 * 나중에 콜백에서 같은 브라우저인지 확인하는 데 씁니다. (다른 사람이 로그인 과정을 가로채지 못하게)
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  const { provider } = await params;
  if (!isSocialProvider(provider)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const next = getSafeRedirectPath(request.nextUrl.searchParams.get("next") ?? undefined) ?? "/";
  const browserVerifier = randomBytes(32).toString("hex");
  const browserChallenge = createHash("sha256").update(browserVerifier).digest("hex");

  try {
    const authorizeUrl = await getSocialAuthorizeUrl(provider, browserChallenge);
    await saveSocialLoginCookie({ provider, browserVerifier, next });
    return NextResponse.redirect(authorizeUrl);
  } catch (error) {
    // 서버 터미널에만 남깁니다. (검증값·주소는 남기지 않음)
    console.error("[auth] SNS 로그인을 시작하지 못했습니다.", provider, String(error));
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("socialError", "unavailable");
    return NextResponse.redirect(loginUrl);
  }
}
