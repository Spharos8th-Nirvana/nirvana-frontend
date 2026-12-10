/**
 * 회원정보 수정 타입.
 * 내 정보는 두 서비스에서 나눠 받습니다.
 * - Auth GET /api/v1/auth/me: 이메일·휴대폰·성별
 * - Member GET /api/v1/profiles/me: 이름·닉네임·국가
 * 마케팅 수신은 Auth GET /api/v1/auth/me/marketing-consents 입니다.
 */

/** 성별. null은 선택 안 함 */
export type ProfileGender = "MALE" | "FEMALE";

/** 가입 방식 (Auth). SOCIAL은 SNS로 가입해 비밀번호가 없는 계정 */
export type SignupType = "GENERAL" | "SOCIAL";

/** 화면에서 쓰는 내 정보 (Auth 계정 + Member 프로필을 합친 모양) */
export type MyProfile = {
  userUuid: string;
  /** 로그인 아이디. 바꿀 수 없음 */
  email: string;
  /** 국내 휴대폰 번호, 숫자만. 예: 01012345678 */
  phone: string;
  gender: ProfileGender | null;
  signupType: SignupType;
  name: string;
  nickname: string;
  countryCode: string | null;
};

/** 내 정보 입력값. 입력 칸과 연결되므로 문자열로 다룹니다. */
export type ProfileFormValues = {
  name: string;
  nickname: string;
  countryCode: string;
  /** "" 은 선택 안 함 */
  gender: ProfileGender | "";
  phone: string;
};

export type ProfileFormField = "name" | "nickname" | "phone";

export type ProfileFormErrors = Partial<Record<ProfileFormField, string>>;

/** 마케팅 수신 설정 */
export type MarketingConsent = {
  emailAllowed: boolean;
  smsAllowed: boolean;
  /** 마지막 동의 시각 (UTC, 예: 2026-12-08T05:00:00Z). 동의한 적 없으면 null */
  emailConsentedAt: string | null;
  smsConsentedAt: string | null;
};

/** 마케팅 수신 채널 */
export type MarketingChannel = "email" | "sms";

/**
 * 내 정보 저장 결과.
 * nickname-taken: 이미 쓰는 닉네임 / login-required: 로그인이 끝남 / error: 그 밖의 오류
 */
export type UpdateProfileResult =
  | { ok: true; profile: MyProfile }
  | { ok: false; reason: "nickname-taken" | "login-required" | "error" };

/** 마케팅 수신 저장 결과 */
export type UpdateMarketingConsentResult =
  { ok: true; consent: MarketingConsent } | { ok: false; message: string };
