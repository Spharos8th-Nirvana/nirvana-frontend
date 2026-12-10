"use server";

import { redirect } from "next/navigation";
import { login, logout, toLoginFailureReason } from "@/features/auth/api/login-api";
import type { LoginRequest, LoginResult } from "@/features/auth/types/login";
import { WITHDRAWN_PENDING_STATUS } from "@/features/auth/utils/redirect-path";
import { validateEmail } from "@/features/auth/utils/validate-signup";
import { clearTokenCookies, getRefreshToken, saveTokenCookies } from "@/lib/auth/auth-cookies";

/** 비밀번호 길이 상한. 터무니없이 긴 입력은 백엔드에 보내지 않습니다. */
const PASSWORD_MAX_LENGTH = 100;

/**
 * 로그인: 백엔드에 로그인 요청 → 받은 토큰 2개를 HttpOnly 쿠키에 저장.
 * 토큰은 화면(브라우저)으로 돌려주지 않고 성공 여부만 돌려줍니다.
 */
export async function loginAction(request: LoginRequest): Promise<LoginResult> {
  // 화면에서 검사했어도 서버에서 한 번 더 확인합니다. (요청은 누구나 직접 보낼 수 있음)
  const email = typeof request?.email === "string" ? request.email.trim() : "";
  const password = typeof request?.password === "string" ? request.password : "";
  if (validateEmail(email) || !password || password.length > PASSWORD_MAX_LENGTH) {
    return { ok: false, reason: "invalid" };
  }

  try {
    const tokens = await login({ email, password });
    await saveTokenCookies(tokens);
    return { ok: true, withdrawalPending: tokens.status === WITHDRAWN_PENDING_STATUS };
  } catch (error) {
    return { ok: false, reason: toLoginFailureReason(error) };
  }
}

/**
 * 로그아웃: 백엔드에 이 브라우저의 로그인 종료 요청 → 쿠키 삭제 → 홈으로.
 * 백엔드 요청이 실패해도 쿠키는 지웁니다. (이 브라우저에서는 로그아웃 상태가 되도록)
 */
export async function logoutAction(): Promise<void> {
  const refreshToken = await getRefreshToken();

  if (refreshToken) {
    try {
      await logout(refreshToken);
    } catch {
      // 백엔드가 응답하지 않아도 아래에서 쿠키를 지웁니다.
    }
  }

  await clearTokenCookies();
  redirect("/");
}
