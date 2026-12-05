import "server-only";

import { isNotFoundError, serverApiData, type PageResponse } from "@/lib/api/api-response";
import type { TempleDetailResponse, TempleSummaryResponse } from "@/features/temple/types/temple";

/** 사찰 목록 (이름순, 최대 100개). 로그인 필요 없음 */
export async function getTemples(): Promise<TempleSummaryResponse[]> {
  const page = await serverApiData<PageResponse<TempleSummaryResponse>>(
    "/api/v1/temples?sort=NAME_ASC&size=100",
  );
  return page.content;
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
