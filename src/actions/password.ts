"use server";

import { z } from "zod";
import { changePassword } from "@/features/auth/api/account-api";
import type { PasswordChangeResult } from "@/features/auth/types/account";
import { validatePasswordChange } from "@/features/auth/utils/validate-password-change";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";

/** 화면에서 받은 비밀번호 변경 입력값 모양 */
const passwordChangeSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string(),
  newPasswordConfirmation: z.string(),
});

/**
 * 비밀번호 변경.
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다.
 * 비밀번호 값은 로그에 남기지 않습니다.
 */
export async function changePasswordAction(values: unknown): Promise<PasswordChangeResult> {
  const parsed = passwordChangeSchema.safeParse(values);
  // 화면과 같은 규칙으로 한 번 더 검사합니다. (최종 검증은 Auth)
  if (!parsed.success || Object.values(validatePasswordChange(parsed.data)).some(Boolean)) {
    return { ok: false, reason: "error" };
  }
  if (!(await getAccessToken())) {
    return { ok: false, reason: "login-required" };
  }

  try {
    await changePassword(parsed.data);
    return { ok: true };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (토큰·서버 주소·비밀번호는 남기지 않음)
    console.error(
      "[auth] 비밀번호를 바꾸지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );

    if (error instanceof ApiError && error.code === "PASSWORD_MISMATCH") {
      return { ok: false, reason: "wrong-current" };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, reason: "login-required" };
    }
    // SNS로 가입한 계정은 비밀번호가 없어서 Auth가 403을 줍니다.
    if (error instanceof ApiError && error.status === 403) {
      return { ok: false, reason: "social-account" };
    }
    return { ok: false, reason: "error" };
  }
}
