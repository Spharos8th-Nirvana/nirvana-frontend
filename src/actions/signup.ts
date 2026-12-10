"use server";

import {
  registerUser,
  sendSignupVerificationEmail,
  verifySignupEmail,
} from "@/features/auth/api/signup-server-api";
import { registerSocialUser } from "@/features/auth/api/social-login-api";
import {
  signupEmailSchema,
  signupRequestSchema,
  socialSignupRequestSchema,
  verifySignupEmailSchema,
} from "@/features/auth/schemas/signup";
import type { SignupErrorCode, SignupResult } from "@/features/auth/types/signup";
import { ApiError } from "@/lib/api/server-api-client";
import { clearSocialSignupCookie, getSocialSignupCookie } from "@/lib/auth/social-cookies";

const COMMON_ERROR_MESSAGE = "잠시 후 다시 시도해 주세요.";

const signupErrorCodes: readonly SignupErrorCode[] = [
  "VALIDATION_FAILED",
  "INVALID_REQUEST",
  "EMAIL_ALREADY_USED",
  "EMAIL_RESEND_TOO_SOON",
  "EMAIL_DELIVERY_FAILED",
  "INVALID_EMAIL_VERIFICATION_CODE",
  "INVALID_EMAIL_VERIFICATION_TOKEN",
  "INVALID_SOCIAL_SIGNUP_TOKEN",
  "SERVICE_UNAVAILABLE",
  "INTERNAL_SERVER_ERROR",
];

/** 백엔드 오류 코드와 입력칸별 이유를 회원가입 화면에 전달합니다. */
function toSignupFailure(error: unknown): SignupResult<never> {
  if (error instanceof ApiError) {
    const code = signupErrorCodes.find((knownCode) => knownCode === error.code);
    if (code) {
      return {
        ok: false,
        error: { code, message: COMMON_ERROR_MESSAGE, details: error.details },
      };
    }
  }

  return {
    ok: false,
    error: { code: "INTERNAL_SERVER_ERROR", message: COMMON_ERROR_MESSAGE },
  };
}

/** 로그인 토큰 없이 회원가입 인증번호 발송을 요청합니다. */
export async function sendSignupVerificationCodeAction(
  email: unknown,
): Promise<SignupResult<null>> {
  const parsed = signupEmailSchema.safeParse(email);

  if (!parsed.success) {
    const reason = parsed.error.issues[0].message;
    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: reason,
        details: [{ field: "email", reason }],
      },
    };
  }

  // 검증을 통과하고 앞뒤 공백까지 정리된 이메일만 Auth에 보냅니다.
  const trimmedEmail = parsed.data;

  try {
    await sendSignupVerificationEmail(trimmedEmail);
    return { ok: true, data: null };
  } catch (error) {
    return toSignupFailure(error);
  }
}

/** 인증번호를 확인하고, 회원가입에 쓸 인증 토큰을 반환합니다. */
export async function verifySignupEmailAction(
  email: unknown,
  code: unknown,
): Promise<SignupResult<{ verificationToken: string }>> {
  const parsed = verifySignupEmailSchema.safeParse({ email, code });

  if (!parsed.success) {
    // Zod가 알려준 입력칸 이름과 이유를 화면이 사용하는 오류 형식으로 바꿉니다.
    const details = parsed.error.issues.map((issue) => ({
      field: String(issue.path[0]),
      reason: issue.message,
    }));

    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "이메일과 인증번호를 확인해 주세요.",
        details,
      },
    };
  }

  try {
    const data = await verifySignupEmail(parsed.data);
    return { ok: true, data };
  } catch (error) {
    return toSignupFailure(error);
  }
}

/** 가입 정보를 검사한 뒤, 인증 토큰과 함께 가입을 요청합니다. */
export async function submitSignupAction(
  request: unknown,
): Promise<SignupResult<{ userUuid: string; status: "PENDING_REGISTRATION" }>> {
  const parsed = signupRequestSchema.safeParse(request);

  if (!parsed.success) {
    // 특정 입력칸의 오류만 details에 담고, 요청 전체의 오류는 공통 문구로 안내합니다.
    const details = parsed.error.issues.flatMap((issue) => {
      const field = issue.path[0];
      return typeof field === "string" ? [{ field, reason: issue.message }] : [];
    });

    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "가입 정보를 확인해 주세요.",
        details,
      },
    };
  }

  try {
    const data = await registerUser(parsed.data);
    return { ok: true, data };
  } catch (error) {
    return toSignupFailure(error);
  }
}

/**
 * SNS 가입. 가입 증빙은 쿠키에서 꺼내 붙이고(화면으로 보내지 않음), 성공하면 쿠키를 지웁니다.
 * 자동 로그인은 없어서 가입 뒤 SNS 로그인을 한 번 더 합니다.
 */
export async function submitSocialSignupAction(
  request: unknown,
): Promise<SignupResult<{ userUuid: string }>> {
  const signupCookie = await getSocialSignupCookie();
  if (!signupCookie) {
    return {
      ok: false,
      error: { code: "INVALID_SOCIAL_SIGNUP_TOKEN", message: COMMON_ERROR_MESSAGE },
    };
  }

  const parsed = socialSignupRequestSchema.safeParse(request);
  if (!parsed.success) {
    const details = parsed.error.issues.flatMap((issue) => {
      const field = issue.path[0];
      return typeof field === "string" ? [{ field, reason: issue.message }] : [];
    });
    return {
      ok: false,
      error: { code: "VALIDATION_FAILED", message: "가입 정보를 확인해 주세요.", details },
    };
  }

  try {
    const data = await registerSocialUser({
      ...parsed.data,
      socialSignupToken: signupCookie.socialSignupToken,
    });
    await clearSocialSignupCookie();
    return { ok: true, data: { userUuid: data.userUuid } };
  } catch (error) {
    if (error instanceof ApiError && error.code === "INVALID_SOCIAL_SIGNUP_TOKEN") {
      await clearSocialSignupCookie();
    }
    return toSignupFailure(error);
  }
}
