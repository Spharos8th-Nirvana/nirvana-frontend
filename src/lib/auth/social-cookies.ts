import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";

/**
 * SNS 로그인 중에만 잠깐 쓰는 HttpOnly 쿠키.
 * - 로그인 쿠키: 시작할 때 만든 검증값(browserVerifier)과 돌아갈 주소. 백엔드 state와 같은 5분.
 * - 가입 쿠키: 처음 온 사람의 가입 증빙과 제공자 이메일. 백엔드 가입 증빙과 같은 10분.
 * 브라우저 JavaScript는 읽을 수 없고, 쓰고 나면 바로 지웁니다.
 */
const SOCIAL_LOGIN_COOKIE = "nirvana_social_login";
const SOCIAL_SIGNUP_COOKIE = "nirvana_social_signup";
const SOCIAL_LOGIN_MAX_AGE_SECONDS = 5 * 60;
const SOCIAL_SIGNUP_MAX_AGE_SECONDS = 10 * 60;

const providerSchema = z.enum(["kakao", "naver", "google"]);

const socialLoginCookieSchema = z.object({
  provider: providerSchema,
  browserVerifier: z.string().regex(/^[a-f0-9]{64}$/),
  next: z.string(),
});

const socialSignupCookieSchema = z.object({
  provider: providerSchema,
  socialSignupToken: z.uuid(),
  email: z.string().nullable(),
});

export type SocialLoginCookie = z.infer<typeof socialLoginCookieSchema>;
export type SocialSignupCookie = z.infer<typeof socialSignupCookieSchema>;

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    // 제공자 화면에서 우리 주소로 돌아오는 이동(GET)에도 쿠키가 실려야 해서 Lax입니다.
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function parseCookie<T>(value: string | undefined, schema: z.ZodType<T>): T | null {
  if (!value) return null;
  try {
    const parsed = schema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveSocialLoginCookie(value: SocialLoginCookie) {
  (await cookies()).set(
    SOCIAL_LOGIN_COOKIE,
    JSON.stringify(value),
    cookieOptions(SOCIAL_LOGIN_MAX_AGE_SECONDS),
  );
}

/** 로그인 쿠키를 꺼내고 바로 지웁니다. (한 번만 쓰도록) */
export async function takeSocialLoginCookie(): Promise<SocialLoginCookie | null> {
  const cookieStore = await cookies();
  const value = parseCookie(cookieStore.get(SOCIAL_LOGIN_COOKIE)?.value, socialLoginCookieSchema);
  cookieStore.delete(SOCIAL_LOGIN_COOKIE);
  return value;
}

export async function saveSocialSignupCookie(value: SocialSignupCookie) {
  (await cookies()).set(
    SOCIAL_SIGNUP_COOKIE,
    JSON.stringify(value),
    cookieOptions(SOCIAL_SIGNUP_MAX_AGE_SECONDS),
  );
}

export async function getSocialSignupCookie(): Promise<SocialSignupCookie | null> {
  return parseCookie((await cookies()).get(SOCIAL_SIGNUP_COOKIE)?.value, socialSignupCookieSchema);
}

export async function clearSocialSignupCookie() {
  (await cookies()).delete(SOCIAL_SIGNUP_COOKIE);
}
