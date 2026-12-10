import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";

/**
 * 비밀번호 찾기 중에만 잠깐 쓰는 HttpOnly 쿠키.
 * 인증번호 확인 뒤 받은 재설정 증빙(resetToken)과 이메일을 Next 서버만 읽을 수 있게 보관합니다.
 * 브라우저 JavaScript는 읽을 수 없고, 백엔드 증빙과 같은 30분 뒤 사라집니다. 쓰고 나면 바로 지웁니다.
 */
const PASSWORD_RESET_COOKIE = "nirvana_password_reset";
const PASSWORD_RESET_MAX_AGE_SECONDS = 30 * 60;

const passwordResetCookieSchema = z.object({
  email: z.string(),
  resetToken: z.uuid(),
});

export type PasswordResetCookie = z.infer<typeof passwordResetCookieSchema>;

export async function savePasswordResetCookie(value: PasswordResetCookie) {
  (await cookies()).set(PASSWORD_RESET_COOKIE, JSON.stringify(value), {
    httpOnly: true,
    // 로컬 개발(http)에서는 Secure를 끄고, 배포(https)에서만 켭니다.
    secure: process.env.NODE_ENV === "production",
    // 우리 사이트 안의 Server Action에서만 쓰므로 Strict입니다.
    sameSite: "strict",
    path: "/",
    maxAge: PASSWORD_RESET_MAX_AGE_SECONDS,
  });
}

export async function getPasswordResetCookie(): Promise<PasswordResetCookie | null> {
  const value = (await cookies()).get(PASSWORD_RESET_COOKIE)?.value;
  if (!value) return null;
  try {
    const parsed = passwordResetCookieSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function clearPasswordResetCookie() {
  (await cookies()).delete(PASSWORD_RESET_COOKIE);
}
