import "server-only";
import { serverApiData, type ApiResponse } from "@/lib/api/api-response";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  MarketingChannel,
  MarketingConsent,
  MyProfile,
  ProfileFormValues,
  ProfileGender,
  SignupType,
} from "@/features/member/types/profile";

/**
 * 회원정보 API (서버 전용).
 * 내 정보는 Auth(이메일·휴대폰·성별)와 Member(이름·닉네임·국가) 두 곳에 나뉘어 있어서 둘 다 부르고 합칩니다.
 */

/** Auth GET·PUT /api/v1/auth/me 응답 (필요한 칸만) */
type AuthAccountResponse = {
  userUuid: string;
  email: string;
  phone: string;
  gender: ProfileGender | null;
  /** GENERAL: 이메일 가입, SOCIAL: SNS 가입(비밀번호 없음) */
  signupType: SignupType;
};

/** Member GET·PUT /api/v1/profiles/me 응답 */
type MemberProfileResponse = {
  userUuid: string;
  name: string;
  nickname: string;
  countryCode: string | null;
};

/** 본문을 JSON으로 보내고 응답 껍데기를 벗겨 data만 돌려줍니다. */
async function sendJson<T>(path: string, method: "PUT" | "PATCH", body: unknown): Promise<T> {
  const response = await serverApiRequest<ApiResponse<T>>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.success || response.data === null) {
    throw new ApiError("Backend API returned no data.", 502);
  }
  return response.data;
}

function toMyProfile(account: AuthAccountResponse, profile: MemberProfileResponse): MyProfile {
  return {
    userUuid: account.userUuid,
    email: account.email,
    phone: account.phone,
    gender: account.gender,
    signupType: account.signupType,
    name: profile.name,
    nickname: profile.nickname,
    countryCode: profile.countryCode,
  };
}

/** 내 정보 (Auth 계정 + Member 프로필) */
export async function getMyProfile(): Promise<MyProfile> {
  const [account, profile] = await Promise.all([
    serverApiData<AuthAccountResponse>("/api/v1/auth/me"),
    serverApiData<MemberProfileResponse>("/api/v1/profiles/me"),
  ]);
  return toMyProfile(account, profile);
}

/**
 * 내 정보 저장.
 * Member를 먼저 저장합니다. 닉네임이 겹치면(409) 여기서 멈춰서 Auth 쪽은 바꾸지 않습니다.
 */
export async function updateMyProfile(values: ProfileFormValues): Promise<MyProfile> {
  const profile = await sendJson<MemberProfileResponse>("/api/v1/profiles/me", "PUT", {
    name: values.name,
    nickname: values.nickname,
    countryCode: values.countryCode,
  });

  // 휴대폰·성별은 통째로 바꾸는 API라 둘 다 보냅니다. 성별을 고르지 않았으면 null
  const account = await sendJson<AuthAccountResponse>("/api/v1/auth/me", "PUT", {
    phone: values.phone,
    gender: values.gender || null,
  });

  return toMyProfile(account, profile);
}

/** 마케팅 수신 설정 */
export async function getMarketingConsent(): Promise<MarketingConsent> {
  return serverApiData<MarketingConsent>("/api/v1/auth/me/marketing-consents");
}

/** 마케팅 수신 하나 바꾸기. 바뀐 뒤의 전체 설정을 돌려줍니다. */
export async function updateMarketingConsent(
  channel: MarketingChannel,
  allowed: boolean,
): Promise<MarketingConsent> {
  const body = channel === "email" ? { emailAllowed: allowed } : { smsAllowed: allowed };
  return sendJson<MarketingConsent>("/api/v1/auth/me/marketing-consents", "PATCH", body);
}
