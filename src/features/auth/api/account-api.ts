import "server-only";
import { serverApiRequest } from "@/lib/api/server-api-client";
import type { PasswordChangeValues } from "@/features/auth/types/account";

/**
 * 비밀번호 변경 API (서버 전용, 로그인한 일반 회원만).
 * PUT /api/v1/auth/me/password → 204 (응답 본문 없음)
 * - 성공하면 지금 브라우저의 로그인은 유지되고, 같은 계정의 다른 브라우저 로그인은 모두 끊깁니다.
 * - 오류: 400 PASSWORD_MISMATCH(지금 비밀번호 틀림)·VALIDATION_FAILED, 401, 403(SNS 가입 계정), 503
 * 회원 탈퇴는 api/withdrawal-api.ts에 있습니다.
 */
export async function changePassword(values: PasswordChangeValues): Promise<void> {
  await serverApiRequest<void>("/api/v1/auth/me/password", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
}
