import "server-only";
import type { SignupRequest } from "@/features/auth/types/signup";

import { serverApiRequest } from "@/lib/api/server-api-client";

/** 가입 전 요청이므로 로그인 토큰 없이 인증번호 발송을 요청합니다. */
export async function sendSignupVerificationEmail(email: string): Promise<void> {
  // Auth는 발송 성공 시 본문이 없는 204를 반환합니다.
  await serverApiRequest<void>(
    "/api/v1/auth/signup/email-verification/send",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    },
    { auth: false },
  );
}

export async function verifySignupEmail(request: { email: string; code: string }) {
  const response = await serverApiRequest<{ data: { verificationToken: string } }>(
    "/api/v1/auth/signup/email-verification/verify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
    { auth: false },
  );

  // 다음 가입 단계에서 이메일 인증을 증명할 때 쓰는 토큰입니다.
  return response.data;
}

/** 이메일 인증을 마친 사용자의 가입 정보를 Auth에 보냅니다. */
export async function registerUser(request: SignupRequest) {
  const response = await serverApiRequest<{
    data: { userUuid: string; status: "PENDING_REGISTRATION" };
  }>(
    "/api/v1/auth/signup",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
    { auth: false },
  );

  return response.data;
}
