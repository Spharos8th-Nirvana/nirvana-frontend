"use server";

import { z } from "zod";
import { updateMarketingConsent, updateMyProfile } from "@/features/member/api/profile-api";
import type {
  UpdateMarketingConsentResult,
  UpdateProfileResult,
} from "@/features/member/types/profile";
import { validateProfile } from "@/features/member/utils/validate-profile";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";

const LOGIN_REQUIRED_MESSAGE = "로그인이 끝났어요. 다시 로그인해 주세요.";

/** 화면에서 받은 내 정보 입력값 모양 */
const profileValuesSchema = z.object({
  name: z.string().trim(),
  nickname: z.string().trim(),
  countryCode: z.string().toUpperCase(),
  gender: z.enum(["MALE", "FEMALE", ""]),
  phone: z.string(),
});

/** 서버 터미널에만 남깁니다. (개인정보·서버 주소는 남기지 않음) */
function logFailure(message: string, error: unknown) {
  console.error(
    `[profile] ${message}`,
    error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
  );
}

/**
 * 내 정보 저장.
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다.
 */
export async function updateMyProfileAction(values: unknown): Promise<UpdateProfileResult> {
  const parsed = profileValuesSchema.safeParse(values);
  // 화면과 같은 규칙으로 한 번 더 검사합니다. (최종 검증은 백엔드)
  if (!parsed.success || Object.values(validateProfile(parsed.data)).some(Boolean)) {
    return { ok: false, reason: "error" };
  }
  if (!(await getAccessToken())) {
    return { ok: false, reason: "login-required" };
  }

  try {
    const profile = await updateMyProfile(parsed.data);
    return { ok: true, profile };
  } catch (error) {
    logFailure("내 정보를 저장하지 못했습니다.", error);

    if (error instanceof ApiError && error.code === "NICKNAME_TAKEN") {
      return { ok: false, reason: "nickname-taken" };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, reason: "login-required" };
    }
    return { ok: false, reason: "error" };
  }
}

/** 마케팅 수신 하나 바꾸기 (스위치를 누를 때) */
export async function updateMarketingConsentAction(
  channel: unknown,
  allowed: unknown,
): Promise<UpdateMarketingConsentResult> {
  const parsed = z
    .object({ channel: z.enum(["email", "sms"]), allowed: z.boolean() })
    .safeParse({ channel, allowed });
  if (!parsed.success) {
    return { ok: false, message: "알림 수신 설정을 바꾸지 못했어요. 다시 시도해 주세요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: LOGIN_REQUIRED_MESSAGE };
  }

  try {
    const consent = await updateMarketingConsent(parsed.data.channel, parsed.data.allowed);
    return { ok: true, consent };
  } catch (error) {
    logFailure("알림 수신 설정을 바꾸지 못했습니다.", error);

    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, message: LOGIN_REQUIRED_MESSAGE };
    }
    return { ok: false, message: "알림 수신 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
