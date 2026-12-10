import type { LoginResponse } from "@/features/auth/types/login";
import type { SignupFormValues, SignupGender } from "@/features/auth/types/signup";

/**
 * SNS 로그인 타입. (Auth 소셜 로그인 API 기준)
 * - GET  /api/v1/auth/social/{provider}/authorize  제공자 로그인 화면으로 이동(302)
 * - POST /api/v1/auth/social/{provider}/callback   기존 회원이면 토큰, 처음이면 가입 증빙
 * - POST /api/v1/auth/signup/social                SNS 가입
 * 토큰·가입 증빙·검증값은 Next 서버의 HttpOnly 쿠키에만 두고 화면으로 보내지 않습니다.
 */

/** 주소에 쓰는 제공자 이름. 백엔드에는 대문자(KAKAO)로 보냅니다. */
export type SocialProvider = "kakao" | "naver" | "google";

/** 콜백 요청. browserVerifier는 소문자 16진수 64자입니다. */
export type SocialCallbackRequest = {
  code: string;
  state: string;
  browserVerifier: string;
};

/** 처음 온 사람: 가입할 때 쓸 증빙(10분 유효)과 제공자가 알려 준 이메일 */
export type SocialSignupChallenge = {
  socialSignupToken: string;
  email: string | null;
};

/** 콜백 응답의 data. 기존 회원이면 로그인 응답, 처음이면 가입 증빙입니다. */
export type SocialCallbackResponse = LoginResponse | SocialSignupChallenge;

/**
 * 로그인 화면에 보여 줄 SNS 로그인 실패 이유 (?socialError=)
 * - cancelled: 제공자 화면에서 취소
 * - failed: 인증 실패, 검증값 불일치, 시간 초과(5분)
 * - suspended: 이용이 제한된 계정
 * - unavailable: 서버 설정·장애로 지금 쓸 수 없음
 * - expired: 가입 정보가 만료됨(10분)
 */
export type SocialLoginError = "cancelled" | "failed" | "suspended" | "unavailable" | "expired";

/** SNS 가입 요청 (POST /api/v1/auth/signup/social). 비밀번호는 없습니다. */
export type SocialSignupRequest = {
  socialSignupToken: string;
  email: string;
  name: string;
  phone: string;
  requiredTermsAgreed: true;
  gender?: SignupGender;
  countryCode?: string;
  emailMarketingAgree?: boolean;
  smsMarketingAgree?: boolean;
  /** 제공자 이메일을 쓰지 않거나 인증되지 않은 이메일이면 이메일 인증 토큰이 필요합니다. */
  verificationToken?: string;
};

/** SNS 가입 정보 입력값. 이메일 가입과 같고 비밀번호만 없습니다. */
export type SocialSignupFormValues = Omit<SignupFormValues, "password" | "passwordConfirmation">;
