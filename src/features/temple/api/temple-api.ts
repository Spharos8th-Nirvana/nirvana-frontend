import "server-only";

import { isNotFoundError, serverApiCursorAll, serverApiData } from "@/lib/api/api-response";
import type {
  RegionResponse,
  TempleDetailResponse,
  TempleSummaryResponse,
} from "@/features/temple/types/temple";

/** 사찰 목록을 한 번에 받는 개수 (백엔드 최대 100개) */
const TEMPLE_PAGE_SIZE = 100;
/** 사찰 목록을 이어 받는 최대 횟수 (1,000곳까지) */
const TEMPLE_MAX_REQUESTS = 10;

/** 사찰 목록 (이름순, 최대 1,000곳). region(지역 코드)을 주면 그 지역만. 로그인 필요 없음 */
export async function getTemples(region?: string): Promise<TempleSummaryResponse[]> {
  const query = new URLSearchParams({ sort: "NAME_ASC", size: String(TEMPLE_PAGE_SIZE) });
  if (region) {
    query.set("region", region);
  }

  const { items } = await serverApiCursorAll<TempleSummaryResponse>(
    "/api/v1/temples",
    query,
    TEMPLE_MAX_REQUESTS,
  );
  return items;
}

/** 지역 목록 (시·도 17개). 로그인 필요 없음 */
export async function getRegions(): Promise<RegionResponse[]> {
  return serverApiData<RegionResponse[]>("/api/v1/regions");
}

/** 사찰 상세. 없는 사찰이면 null */
export async function getTemple(templeUuid: string): Promise<TempleDetailResponse | null> {
  try {
    return await serverApiData<TempleDetailResponse>(
      `/api/v1/temples/${encodeURIComponent(templeUuid)}`,
    );
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}
