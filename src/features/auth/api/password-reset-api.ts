import "server-only";
import type { ApiResponse } from "@/lib/api/api-response";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";

/**
 * 비밀번호 찾기(재설정) API (서버 전용, 로그인 전이라 토큰 없이 부름).
 * ① 인증번호 받기 → 204. 계정이 없거나 SNS 전용·탈퇴 계정이어도 같은 204이고 메일만 안 보냅니다.
 * ② 인증번호 확인 → resetToken(30분·1회용). 인증번호는 5분 유효, 5번 틀리면 무효.
 * ③ 새 비밀번호 저장 → 204. 성공하면 그 계정의 모든 로그인이 끊기고 로그인 잠금이 풀립니다.
 */

function postJson<T>(path: string, body: unknown): Promise<T> {
  return serverApiRequest<T>(
    path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    { auth: false },
  );
}

/** ① 재설정 인증번호를 가입 이메일로 보냅니다. */
export async function sendPasswordResetCode(email: string): Promise<void> {
  await postJson<void>("/api/v1/auth/password-reset/email-verification/send", { email });
}

/** ② 인증번호를 확인하고 재설정 증빙(resetToken)을 받습니다. */
export async function verifyPasswordResetCode(email: string, code: string): Promise<string> {
  const response = await postJson<ApiResponse<{ resetToken: string }>>(
    "/api/v1/auth/password-reset/email-verification/verify",
    { email, code },
  );
  if (!response.data?.resetToken) {
    throw new ApiError("Backend API returned no data.", 502);
  }
  return response.data.resetToken;
}

/** ③ 재설정 증빙과 함께 새 비밀번호를 저장합니다. */
export async function resetPassword(request: {
  email: string;
  resetToken: string;
  newPassword: string;
  newPasswordConfirmation: string;
}): Promise<void> {
  await postJson<void>("/api/v1/auth/password/reset", request);
}
