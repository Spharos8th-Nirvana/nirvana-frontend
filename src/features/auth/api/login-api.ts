import "server-only";
import { cache } from "react";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import type {
  LoginFailureReason,
  LoginRequest,
  LoginResponse,
  MyAccount,
} from "@/features/auth/types/login";

/**
 * 로그인 API (서버 전용).
 * 토큰은 이 파일과 Server Action 안에서만 다루고, 화면(브라우저)으로 보내지 않습니다.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

/** 백엔드 오류 코드 → 화면 안내 종류 */
const LOGIN_FAILURE_BY_CODE: Record<string, LoginFailureReason> = {
  INVALID_CREDENTIALS: "invalid",
  VALIDATION_FAILED: "invalid",
  ACCOUNT_SUSPENDED: "suspended",
  ACCOUNT_PENDING_APPROVAL: "pending",
  LOGIN_LOCKED: "locked",
};

export function toLoginFailureReason(error: unknown): LoginFailureReason {
  if (error instanceof ApiError && error.code) {
    return LOGIN_FAILURE_BY_CODE[error.code] ?? "error";
  }
  return "error";
}

/** POST /api/v1/auth/login → 토큰 2개와 계정 정보 */
export async function login(request: LoginRequest): Promise<LoginResponse> {
  const response = await serverApiRequest<ApiResponse<LoginResponse>>(
    "/api/v1/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
    { auth: false },
  );
  return response.data;
}

/** POST /api/v1/auth/logout → 204. 이 브라우저의 로그인만 끊습니다. */
export async function logout(refreshToken: string): Promise<void> {
  await serverApiRequest<void>(
    "/api/v1/auth/logout",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    },
    { auth: false },
  );
}

/**
 * GET /api/v1/auth/me → 내 계정. 로그인 전이거나 확인할 수 없으면 null.
 * 헤더의 로그인 전·후 모양과 홈 패스포트 버튼을 보일지 정하는 데 씁니다.
 * 한 요청 안에서 레이아웃과 페이지가 함께 불러도 백엔드에는 한 번만 묻습니다.
 */
export const getMyAccount = cache(async (): Promise<MyAccount | null> => {
  // 토큰 쿠키가 없으면 로그인 전이므로 백엔드에 묻지 않습니다.
  if (!(await getAccessToken())) {
    return null;
  }

  try {
    const response = await serverApiRequest<ApiResponse<MyAccount>>("/api/v1/auth/me");
    return response.data;
  } catch {
    return null;
  }
});
