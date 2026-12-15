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

/** 백엔드 무한 스크롤 목록 응답. hasNext가 false면 nextCursor는 null */
export type CursorResponse<T> = {
  content: T[];
  nextCursor: string | null;
  hasNext: boolean;
};

/** 커서 방식으로 바뀌기 전 서버가 주는 응답도 받을 수 있게 둘 다 허용합니다. */
type CursorOrPageResponse<T> = Partial<CursorResponse<T>> &
  Partial<Pick<PageResponse<T>, "totalElements">> & { content: T[] };

/**
 * 커서 목록을 nextCursor로 끝까지 이어 받습니다. (요청 maxRequests번까지)
 * 예전 페이지 응답(hasNext 없음)이면 첫 묶음만 받고 멈춥니다.
 * complete: 목록 끝까지 받았으면 true
 */
export async function serverApiCursorAll<T>(
  path: string,
  query: URLSearchParams,
  maxRequests: number,
  options: ServerApiDataOptions = {},
): Promise<{ items: T[]; complete: boolean }> {
  const items: T[] = [];
  let cursor: string | null = null;

  for (let request = 0; request < maxRequests; request += 1) {
    const requestQuery = new URLSearchParams(query);
    if (cursor) {
      requestQuery.set("cursor", cursor);
    }
    const page = await serverApiData<CursorOrPageResponse<T>>(
      `${path}?${requestQuery.toString()}`,
      options,
    );
    items.push(...page.content);

    if (page.hasNext === undefined) {
      return { items, complete: page.totalElements === page.content.length };
    }
    if (!page.hasNext || !page.nextCursor) {
      return { items, complete: !page.hasNext };
    }
    cursor = page.nextCursor;
  }

  return { items, complete: false };
}

type ServerApiDataOptions = {
  /**
   * false면 로그인 토큰을 붙이지 않고 쿠키도 읽지 않습니다. (기본 true)
   * 로그인과 상관없는 공개 목록을 서버에 잠깐 저장(캐시)해 둘 때 씁니다.
   */
  auth?: boolean;
};

/** 백엔드에 요청하고 응답 껍데기를 벗겨 data만 돌려줍니다. */
export async function serverApiData<T>(
  path: string,
  { auth = true }: ServerApiDataOptions = {},
): Promise<T> {
  const body = await serverApiRequest<ApiResponse<T>>(path, {}, { auth });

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
