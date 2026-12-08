import "server-only";

import { isNotFoundError, serverApiData, type PageResponse } from "@/lib/api/api-response";
import type {
  RegionResponse,
  TempleDetailResponse,
  TempleSummaryResponse,
} from "@/features/temple/types/temple";

/** 사찰 목록 (이름순, 최대 100개). region(지역 코드)을 주면 그 지역만. 로그인 필요 없음 */
export async function getTemples(region?: string): Promise<TempleSummaryResponse[]> {
  const query = new URLSearchParams({ sort: "NAME_ASC", size: "100" });
  if (region) {
    query.set("region", region);
  }

  const page = await serverApiData<PageResponse<TempleSummaryResponse>>(
    `/api/v1/temples?${query.toString()}`,
  );
  return page.content;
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
