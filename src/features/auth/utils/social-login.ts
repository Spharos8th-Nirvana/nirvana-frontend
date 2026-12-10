import type { SocialLoginError, SocialProvider } from "@/features/auth/types/social";

/** 제공자 → 화면 이름 */
export const socialProviderNames: Record<SocialProvider, string> = {
  kakao: "카카오",
  naver: "네이버",
  google: "구글",
};

/** 주소의 제공자 이름이 우리가 쓰는 값인지 확인합니다. */
export function isSocialProvider(value: string): value is SocialProvider {
  return Object.hasOwn(socialProviderNames, value);
}

const socialLoginErrorMessages: Record<SocialLoginError, string> = {
  cancelled: "SNS 로그인을 취소했어요.",
  failed: "SNS 로그인을 마치지 못했어요. 처음부터 다시 시도해 주세요.",
  suspended: "이용이 제한된 계정이에요.",
  unavailable: "지금은 SNS 로그인을 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요.",
  expired: "가입 시간이 지났어요. SNS 로그인부터 다시 시도해 주세요.",
};

/** ?socialError= 값 → 화면 문구. 모르는 값이면 null */
export function getSocialLoginErrorMessage(value: string | undefined): string | null {
  if (!value || !Object.hasOwn(socialLoginErrorMessages, value)) {
    return null;
  }
  return socialLoginErrorMessages[value as SocialLoginError];
}
