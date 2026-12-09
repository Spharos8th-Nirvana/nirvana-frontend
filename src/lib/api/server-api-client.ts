import "server-only";
import {
  canWriteTokenCookies,
  clearTokenCookies,
  getAccessToken,
  getRefreshToken,
  saveTokenCookies,
  type TokenPair,
} from "@/lib/auth/auth-cookies";

export type ApiErrorDetail = {
  field: string;
  reason: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** 백엔드 오류 코드 */
    public readonly code?: string,
    /** 백엔드가 반환한 필드별 오류 사유 */
    public readonly details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ServerApiOptions = {
  /**
   * 로그인 토큰을 붙일지 여부 (기본 true).
   * 로그인·재발급·로그아웃처럼 토큰 없이 부르는 API는 false로 둡니다.
   * false이면 401이 와도 재발급하지 않습니다.
   */
  auth?: boolean;
};

/** 백엔드(Gateway) 주소. 서버에서만 읽고 화면에는 보내지 않습니다. */
export function getBackendBaseUrl(): string {
  const baseUrl = process.env.BACKEND_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("BACKEND_API_BASE_URL is not configured.");
  }

  return baseUrl;
}

/** 오류 응답 본문 { error: { code } }에서 코드만 꺼냅니다. 본문이 다르면 비워 둡니다. */
async function readErrorInfo(response: Response): Promise<{
  code?: string;
  details?: ApiErrorDetail[];
}> {
  try {
    const body = (await response.json()) as {
      error?: {
        code?: unknown;
        details?: unknown;
      };
    };

    const code = typeof body.error?.code === "string" ? body.error.code : undefined;

    const details = Array.isArray(body.error?.details)
      ? body.error.details.filter(
          (detail): detail is ApiErrorDetail =>
            typeof detail === "object" &&
            detail !== null &&
            typeof (detail as { field?: unknown }).field === "string" &&
            typeof (detail as { reason?: unknown }).reason === "string",
        )
      : undefined;

    return {
      code,
      details: details?.length ? details : undefined,
    };
  } catch {
    return {};
  }
}

function send(path: string, init: RequestInit, accessToken?: string): Promise<Response> {
  const url = new URL(path, getBackendBaseUrl());

  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return fetch(url, {
    ...init,
    cache: init.cache ?? "no-store",
    headers,
  });
}

/** 같은 Refresh 토큰으로 동시에 들어온 재발급을 한 번으로 묶어 두는 시간 */
const REFRESH_SHARE_MS = 30_000;
const refreshRequests = new Map<string, Promise<TokenPair | null>>();

/**
 * POST /api/v1/auth/token/refresh → 새 토큰 2개. 실패하면 null.
 * 백엔드는 이미 쓴 Refresh 토큰이 다시 오면 세션을 끊습니다.
 * 그래서 동시에 들어온 요청(화면 미리 불러오기 등)이 같은 토큰으로 여러 번 재발급하지 않도록,
 * 같은 토큰의 요청은 잠시 동안 첫 결과를 함께 씁니다. (서버 한 대 안에서만 묶입니다)
 */
export function requestTokenRefresh(refreshToken: string): Promise<TokenPair | null> {
  const pending = refreshRequests.get(refreshToken);
  if (pending) return pending;

  const request = serverApiRequest<{ data: TokenPair }>(
    "/api/v1/auth/token/refresh",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    },
    { auth: false },
  )
    .then((response) => response.data)
    .catch((error: unknown) => {
      // 400·401: 끝났거나 이미 쓴 Refresh 토큰 → 다시 로그인해야 함
      if (error instanceof ApiError && (error.status === 400 || error.status === 401)) {
        return null;
      }
      // 그 밖의 오류(서버 장애 등)는 로그인을 끊지 않고 그대로 알립니다.
      refreshRequests.delete(refreshToken);
      throw error;
    });

  refreshRequests.set(refreshToken, request);
  setTimeout(() => refreshRequests.delete(refreshToken), REFRESH_SHARE_MS);
  return request;
}

export async function serverApiRequest<T>(
  path: string,
  init: RequestInit = {},
  { auth = true }: ServerApiOptions = {},
): Promise<T> {
  const accessToken = auth ? await getAccessToken() : undefined;
  let response = await send(path, init, accessToken);

  // 401이면 재발급 1번 → 원래 요청 1번 다시.
  // 쿠키를 바꿀 수 없는 곳(Server Component)에서는 재발급하지 않습니다.
  // 재발급하면 Refresh 토큰이 바뀌는데 새 값을 저장하지 못하면 로그인이 끊기기 때문입니다.
  // 화면을 그리는 요청은 proxy가 Access 토큰이 끝나기 전에 미리 재발급합니다.
  if (response.status === 401 && auth && (await canWriteTokenCookies())) {
    const refreshToken = await getRefreshToken();
    const tokens = refreshToken ? await requestTokenRefresh(refreshToken) : null;

    if (!tokens) {
      await clearTokenCookies();
    } else {
      await saveTokenCookies(tokens);
      response = await send(path, init, tokens.accessToken);
    }
  }

  if (!response.ok) {
    const errorInfo = await readErrorInfo(response);

    throw new ApiError(
      "Backend API request failed.",
      response.status,
      errorInfo.code,
      errorInfo.details,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
