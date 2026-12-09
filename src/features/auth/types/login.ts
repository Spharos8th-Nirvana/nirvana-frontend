/**
 * 로그인 타입.
 * 백엔드가 응답 본문으로 토큰을 주면, Next 서버가 HttpOnly 쿠키에 보관합니다.
 * 브라우저(화면)는 토큰을 받지 않으므로, 화면에 돌려주는 결과에는 성공 여부만 담습니다.
 */

/** 로그인 요청 (POST /api/v1/auth/login) */
export type LoginRequest = {
  email: string;
  password: string;
};

/** 로그인 화면의 입력값 */
export type LoginFormValues = LoginRequest;

/** 로그인 응답의 data (POST /api/v1/auth/login). 토큰은 서버에서만 다룹니다. */
export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  /** Access 토큰 유효 시간(초) */
  expiresIn: number;
  accountUuid: string;
  accountType: string;
  status: string;
};

/** 내 계정 (GET /api/v1/auth/me) */
export type MyAccount = {
  userUuid: string;
  email: string;
  phone: string;
  gender: string;
  signupType: string;
  status: string;
  requiredTermsAgreedAt: string | null;
};

/**
 * 로그인 실패 이유 (화면 안내용). 백엔드 오류 코드에 맞춰 나눕니다.
 * - invalid: INVALID_CREDENTIALS, 이메일 또는 비밀번호가 맞지 않음 (어느 쪽인지 알려 주지 않음)
 * - suspended: ACCOUNT_SUSPENDED, 이용이 제한된 계정
 * - pending: ACCOUNT_PENDING_APPROVAL, 가입 심사 중인 계정
 * - locked: LOGIN_LOCKED, 로그인 시도가 많아 잠시 막힘
 * - error: 그 밖의 오류 (서버 오류, 네트워크 등)
 */
export type LoginFailureReason = "invalid" | "suspended" | "pending" | "locked" | "error";

/** 로그인 결과. withdrawalPending이면 탈퇴 대기 안내 화면으로 보냅니다. */
export type LoginResult =
  { ok: true; withdrawalPending: boolean } | { ok: false; reason: LoginFailureReason };
