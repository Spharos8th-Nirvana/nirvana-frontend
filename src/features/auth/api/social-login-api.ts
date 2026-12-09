import "server-only";
import { ApiError, getBackendBaseUrl, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  SocialCallbackRequest,
  SocialCallbackResponse,
  SocialProvider,
  SocialSignupRequest,
} from "@/features/auth/types/social";

/**
 * SNS 로그인 API (서버 전용). 로그인 전 요청이라 토큰을 붙이지 않습니다.
 * 백엔드 경로의 제공자 이름은 대문자(KAKAO)입니다.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

/** 백엔드가 보내 줄 수 있는 제공자 로그인 화면 주소 (다른 곳으로는 보내지 않음) */
const PROVIDER_AUTHORIZE_HOSTS: Record<SocialProvider, string> = {
  kakao: "kauth.kakao.com",
  naver: "nid.naver.com",
  google: "accounts.google.com",
};

function toBackendProvider(provider: SocialProvider) {
  return provider.toUpperCase();
}

/**
 * GET /authorize → 302 Location(제공자 로그인 화면 주소).
 * 백엔드가 302로 답하므로 따라가지 않고(manual) 주소만 꺼냅니다.
 */
export async function getSocialAuthorizeUrl(
  provider: SocialProvider,
  browserChallenge: string,
): Promise<string> {
  const url = new URL(
    `/api/v1/auth/social/${toBackendProvider(provider)}/authorize`,
    getBackendBaseUrl(),
  );
  url.searchParams.set("browserChallenge", browserChallenge);

  const response = await fetch(url, { redirect: "manual", cache: "no-store" });
  const location = response.headers.get("location");
  if (response.status !== 302 || !location) {
    throw new ApiError("Social authorize request failed.", response.status);
  }

  const authorizeUrl = new URL(location);
  if (
    authorizeUrl.protocol !== "https:" ||
    authorizeUrl.hostname !== PROVIDER_AUTHORIZE_HOSTS[provider]
  ) {
    throw new ApiError("Unexpected social authorize location.", 502);
  }
  return authorizeUrl.toString();
}

/** POST /callback → 기존 회원이면 토큰, 처음이면 가입 증빙 */
export async function requestSocialCallback(
  provider: SocialProvider,
  request: SocialCallbackRequest,
): Promise<SocialCallbackResponse> {
  const response = await serverApiRequest<ApiResponse<SocialCallbackResponse>>(
    `/api/v1/auth/social/${toBackendProvider(provider)}/callback`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
    { auth: false },
  );
  return response.data;
}

/** POST /signup/social → 201. 자동 로그인은 없습니다. */
export async function registerSocialUser(request: SocialSignupRequest) {
  const response = await serverApiRequest<{
    data: { userUuid: string; status: string };
  }>(
    "/api/v1/auth/signup/social",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
    { auth: false },
  );
  return response.data;
}
