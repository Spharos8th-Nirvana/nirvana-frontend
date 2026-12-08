import "server-only";

import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";

/** 백엔드 공통 응답 껍데기. 실제 값은 data 안에 있습니다. */
export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
};

/** 백엔드 목록 응답 (page는 0부터) */
export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/** 백엔드에 요청하고 응답 껍데기를 벗겨 data만 돌려줍니다. */
export async function serverApiData<T>(path: string): Promise<T> {
  const body = await serverApiRequest<ApiResponse<T>>(path);

  if (!body.success || body.data === null) {
    throw new ApiError("Backend API returned no data.", 502);
  }

  return body.data;
}

/**
 * 없는 대상을 찾은 오류인지 확인합니다.
 * 주소의 UUID 모양이 틀리면 백엔드가 400, 없는 UUID면 404를 줍니다.
 */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 400 || error.status === 404);
}
