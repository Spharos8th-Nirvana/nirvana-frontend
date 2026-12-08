import type { PasswordChangeResult, WithdrawalResult } from "@/features/auth/types/account";

/**
 * 계정 API (임시 동작). 비밀번호 변경·회원 탈퇴는 계정(Auth)이 처리합니다.
 * 경로와 응답은 [백엔드 확인]. API가 연결되면 함수 안쪽만 실제 요청으로 바꿉니다.
 */

const MOCK_DELAY_MS = 600;

/** 임시 동작에서 "지금 비밀번호"로 인정하는 값 (화면 확인용) */
const MOCK_CURRENT_PASSWORD = "nirvana12!";

function waitForMockResponse() {
  return new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
}

/** 비밀번호 변경. 임시 동작에서는 `nirvana12!`가 "지금 비밀번호"입니다. */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<PasswordChangeResult> {
  await waitForMockResponse();
  void newPassword;
  if (currentPassword !== MOCK_CURRENT_PASSWORD) {
    return { ok: false, reason: "wrong-current" };
  }
  return { ok: true };
}

/** 회원 탈퇴 신청 */
export async function requestWithdrawal(): Promise<WithdrawalResult> {
  await waitForMockResponse();
  return { ok: true, requestedAt: new Date().toISOString() };
}
