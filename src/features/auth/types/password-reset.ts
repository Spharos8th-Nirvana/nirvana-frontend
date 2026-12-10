/**
 * 비밀번호 찾기(재설정) 타입.
 * 이메일 인증번호 받기 → 인증번호 확인 → 새 비밀번호 저장 → 완료 순서로 진행합니다.
 */
export type PasswordResetStep = "email" | "code" | "password" | "done";

/** 오류 문구를 보여 줄 입력 칸 */
export type PasswordResetField = "email" | "code" | "newPassword" | "newPasswordConfirmation";

/**
 * Server Action → 화면 결과.
 * field: 오류를 보여 줄 칸(없으면 화면 아래 공통 안내) / restart: 인증이 끝나 처음부터 다시 해야 함
 */
export type PasswordResetActionResult =
  { ok: true } | { ok: false; message: string; field?: PasswordResetField; restart?: boolean };
