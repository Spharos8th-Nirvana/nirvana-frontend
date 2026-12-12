import type { PasswordChangeErrors, PasswordChangeValues } from "@/features/auth/types/account";
import { validatePassword, validatePasswordConfirmation } from "@/shared/utils/validate-user";

/**
 * 비밀번호 변경 입력 검사. 화면(usePasswordChangeForm)과 Server Action(actions/password.ts)이 함께 씁니다.
 * 최종 검증은 Auth가 합니다.
 */
export function validatePasswordChange(values: PasswordChangeValues): PasswordChangeErrors {
  const errors: PasswordChangeErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = "지금 비밀번호를 입력해 주세요.";
  }

  const newPasswordError = validatePassword(values.newPassword);
  if (newPasswordError) {
    errors.newPassword = newPasswordError;
  } else if (values.newPassword === values.currentPassword) {
    errors.newPassword = "지금 비밀번호와 다른 비밀번호를 입력해 주세요.";
  }

  const confirmationError = validatePasswordConfirmation(
    values.newPassword,
    values.newPasswordConfirmation,
  );
  if (confirmationError) {
    errors.newPasswordConfirmation = confirmationError;
  }

  return errors;
}
