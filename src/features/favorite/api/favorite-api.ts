import "server-only";

import { serverApiData, type ApiResponse } from "@/lib/api/api-response";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import type {
  FavoritePageResponse,
  FavoriteResponse,
  FavoriteStatusResponse,
  FavoriteTargetType,
} from "@/features/favorite/types/favorite";

/**
 * 즐겨찾기 API (member 서비스). 일반 회원(USER)만 부를 수 있고, 로그인 토큰은 serverApiRequest가 붙입니다.
 * 응답에는 대상 종류·uuid만 있어서 이름·사진은 페이지가 사찰·프로그램 정보와 합칩니다.
 */

/** 목록 한 번에 받을 최대 개수 (백엔드 최대 100) */
const LIST_SIZE = 100;
/** 상태 조회 한 번에 물어볼 최대 개수 (백엔드 최대 50) */
const STATUS_CHUNK = 50;

/** 내 즐겨찾기 (종류별, 최근에 즐겨찾기한 것부터 최대 100개) */
export async function getMyFavorites(targetType: FavoriteTargetType): Promise<FavoriteResponse[]> {
  const query = new URLSearchParams({ targetType, page: "0", size: String(LIST_SIZE) });
  const page = await serverApiData<FavoritePageResponse>(`/api/v1/favorites?${query.toString()}`);
  return page.items;
}

/**
 * 목록 화면의 하트 상태: 넘긴 uuid 중 즐겨찾기한 것만 돌려줍니다.
 * 로그인하지 않았거나 불러오지 못하면 빈 목록(모두 빈 하트)으로 두고 목록 화면은 그대로 보여 줍니다.
 */
export async function getFavoritedUuids(
  targetType: FavoriteTargetType,
  targetUuids: string[],
): Promise<string[]> {
  const uuids = [...new Set(targetUuids)];
  if (uuids.length === 0 || !(await getAccessToken())) return [];

  const chunks: string[][] = [];
  for (let index = 0; index < uuids.length; index += STATUS_CHUNK) {
    chunks.push(uuids.slice(index, index + STATUS_CHUNK));
  }

  try {
    const results = await Promise.all(
      chunks.map((chunk) => {
        const query = new URLSearchParams({ targetType, targetUuids: chunk.join(",") });
        return serverApiData<FavoriteStatusResponse>(
          `/api/v1/favorites/status?${query.toString()}`,
        );
      }),
    );
    return results.flatMap((result) =>
      result.items.filter((item) => item.favorited).map((item) => item.targetUuid),
    );
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소·uuid는 남기지 않음)
    console.error(
      "[favorite] 즐겨찾기 상태를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return [];
  }
}

/** 즐겨찾기 추가. 이미 있으면 그대로 둡니다. (백엔드 201 또는 200) */
export async function addFavorite(
  targetType: FavoriteTargetType,
  targetUuid: string,
): Promise<void> {
  await serverApiRequest<ApiResponse<FavoriteResponse>>("/api/v1/favorites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetType, targetUuid }),
  });
}

/** 즐겨찾기 해제. 없는 것을 지워도 성공입니다. (백엔드 204) */
export async function removeFavorite(
  targetType: FavoriteTargetType,
  targetUuid: string,
): Promise<void> {
  await serverApiRequest<void>(
    `/api/v1/favorites/${encodeURIComponent(targetType)}/${encodeURIComponent(targetUuid)}`,
    { method: "DELETE" },
  );
}
