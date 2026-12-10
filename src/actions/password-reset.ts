"use server";

import { z } from "zod";
import {
  resetPassword,
  sendPasswordResetCode,
  verifyPasswordResetCode,
} from "@/features/auth/api/password-reset-api";
import { signupEmailSchema, verifySignupEmailSchema } from "@/features/auth/schemas/signup";
import type { PasswordResetActionResult } from "@/features/auth/types/password-reset";
import { ApiError } from "@/lib/api/server-api-client";
import { clearTokenCookies } from "@/lib/auth/auth-cookies";
import {
  clearPasswordResetCookie,
  getPasswordResetCookie,
  savePasswordResetCookie,
} from "@/lib/auth/password-reset-cookie";
import { validatePassword, validatePasswordConfirmation } from "@/shared/utils/validate-user";

const COMMON_ERROR_MESSAGE = "잠시 후 다시 시도해 주세요.";
const RESTART_MESSAGE = "인증 시간이 지났어요. 이메일 인증부터 다시 해 주세요.";

/** 서버 터미널에만 남깁니다. (이메일·인증번호·비밀번호·토큰은 남기지 않음) */
function logFailure(message: string, error: unknown) {
  console.error(
    `[auth] ${message}`,
    error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
  );
}

/**
 * ① 재설정 인증번호 받기.
 * Auth는 가입하지 않은 이메일이어도 성공으로 답합니다. (가입 여부를 알려 주지 않기 위해)
 */
export async function sendPasswordResetCodeAction(
  email: unknown,
): Promise<PasswordResetActionResult> {
  const parsed = signupEmailSchema.safeParse(email);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message, field: "email" };
  }

  // 새로 시작하면 전에 받아 둔 재설정 증빙은 버립니다.
  await clearPasswordResetCookie();

  try {
    await sendPasswordResetCode(parsed.data);
    return { ok: true };
  } catch (error) {
    logFailure("비밀번호 재설정 인증번호를 보내지 못했습니다.", error);
    if (error instanceof ApiError && error.code === "EMAIL_RESEND_TOO_SOON") {
      return { ok: false, message: "인증번호는 1분 후에 다시 받을 수 있어요.", field: "email" };
    }
    if (error instanceof ApiError && error.code === "EMAIL_DELIVERY_FAILED") {
      return { ok: false, message: `인증 메일을 보내지 못했어요. ${COMMON_ERROR_MESSAGE}` };
    }
    if (error instanceof ApiError && error.status === 400) {
      return { ok: false, message: "이메일 입력값을 확인해 주세요.", field: "email" };
    }
    return { ok: false, message: `인증번호를 보내지 못했어요. ${COMMON_ERROR_MESSAGE}` };
  }
}

/** ② 인증번호 확인. 맞으면 재설정 증빙을 HttpOnly 쿠키에 보관합니다. (화면으로 보내지 않음) */
export async function verifyPasswordResetCodeAction(
  email: unknown,
  code: unknown,
): Promise<PasswordResetActionResult> {
  const parsed = verifySignupEmailSchema.safeParse({ email, code });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      message: issue.message,
      field: issue.path[0] === "email" ? "email" : "code",
    };
  }

  try {
    const resetToken = await verifyPasswordResetCode(parsed.data.email, parsed.data.code);
    await savePasswordResetCookie({ email: parsed.data.email, resetToken });
    return { ok: true };
  } catch (error) {
    logFailure("비밀번호 재설정 인증번호를 확인하지 못했습니다.", error);
    if (error instanceof ApiError && error.code === "INVALID_EMAIL_VERIFICATION_CODE") {
      return {
        ok: false,
        message: "인증번호가 맞지 않거나 만료됐어요. 인증번호를 다시 확인해 주세요.",
        field: "code",
      };
    }
    return { ok: false, message: `인증번호를 확인하지 못했어요. ${COMMON_ERROR_MESSAGE}` };
  }
}

const newPasswordSchema = z.object({
  newPassword: z.string(),
  newPasswordConfirmation: z.string(),
});

/** ③ 새 비밀번호 저장. 이메일과 재설정 증빙은 화면이 보낸 값이 아니라 쿠키에서 꺼냅니다. */
export async function resetPasswordAction(values: unknown): Promise<PasswordResetActionResult> {
  const parsed = newPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "새 비밀번호를 확인해 주세요.", field: "newPassword" };
  }
  const { newPassword, newPasswordConfirmation } = parsed.data;

  // 화면과 같은 규칙으로 한 번 더 검사합니다. (최종 검증은 Auth)
  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return { ok: false, message: passwordError, field: "newPassword" };
  }
  const confirmationError = validatePasswordConfirmation(newPassword, newPasswordConfirmation);
  if (confirmationError) {
    return { ok: false, message: confirmationError, field: "newPasswordConfirmation" };
  }

  const resetCookie = await getPasswordResetCookie();
  if (!resetCookie) {
    return { ok: false, message: RESTART_MESSAGE, restart: true };
  }

  try {
    await resetPassword({ ...resetCookie, newPassword, newPasswordConfirmation });
    await clearPasswordResetCookie();
    // Auth가 이 계정의 모든 로그인을 끊었으므로, 이 브라우저에 남은 로그인 쿠키도 지웁니다.
    await clearTokenCookies();
    return { ok: true };
  } catch (error) {
    logFailure("비밀번호를 재설정하지 못했습니다.", error);
    if (error instanceof ApiError && error.code === "INVALID_EMAIL_VERIFICATION_TOKEN") {
      await clearPasswordResetCookie();
      return { ok: false, message: RESTART_MESSAGE, restart: true };
    }
    if (error instanceof ApiError && error.status === 400) {
      return { ok: false, message: "비밀번호 규칙을 확인해 주세요.", field: "newPassword" };
    }
    return { ok: false, message: `비밀번호를 바꾸지 못했어요. ${COMMON_ERROR_MESSAGE}` };
  }
}
