/** 비밀번호 변경 입력값 */
export type PasswordChangeValues = {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
};

export type PasswordChangeField = keyof PasswordChangeValues;

export type PasswordChangeErrors = Partial<Record<PasswordChangeField, string>>;

/**
 * 비밀번호 변경 결과 (Server Action → 화면).
 * wrong-current: 지금 비밀번호가 틀림 / login-required: 로그인이 끝남 / social-account: SNS 가입 계정(비밀번호 없음)
 */
export type PasswordChangeFailReason =
  "wrong-current" | "login-required" | "social-account" | "error";

export type PasswordChangeResult = { ok: true } | { ok: false; reason: PasswordChangeFailReason };
/**
 * 회원 탈퇴 신청 응답 (POST /api/v1/auth/me/withdrawal, 202).
 * 신청하면 계정이 WITHDRAWN_PENDING(탈퇴 대기)이 되고, 7일 유예 기간 안에는 취소할 수 있습니다.
 */
export type WithdrawalRequestResponse = {
  status: string;
  withdrawalRequestedAt: string;
  gracePeriodEndsAt: string;
};

/** 탈퇴 신청·취소 결과 (Server Action → 화면) */
export type WithdrawalResult = { ok: true } | { ok: false; message: string };
