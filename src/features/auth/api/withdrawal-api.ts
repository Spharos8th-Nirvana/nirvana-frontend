import "server-only";
import { serverApiRequest } from "@/lib/api/server-api-client";
import type { WithdrawalRequestResponse } from "@/features/auth/types/account";

/**
 * 회원 탈퇴 API (서버 전용, 로그인한 일반 회원만).
 * - POST   /api/v1/auth/me/withdrawal  탈퇴 신청 → 탈퇴 대기(7일 유예)
 * - DELETE /api/v1/auth/me/withdrawal  유예 기간 안에 신청 취소 → ACTIVE
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

const WITHDRAWAL_PATH = "/api/v1/auth/me/withdrawal";

export async function requestWithdrawal(): Promise<WithdrawalRequestResponse> {
  const response = await serverApiRequest<ApiResponse<WithdrawalRequestResponse>>(WITHDRAWAL_PATH, {
    method: "POST",
  });
  return response.data;
}

export async function cancelWithdrawal(): Promise<void> {
  await serverApiRequest<ApiResponse<{ status: string }>>(WITHDRAWAL_PATH, { method: "DELETE" });
}
