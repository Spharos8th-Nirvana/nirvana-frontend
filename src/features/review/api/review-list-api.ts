import "server-only";

import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type { ReviewListState, ReviewPage } from "@/features/review/types/review";

/**
 * 후기 목록 API (서버에서만 부름). 로그인 없이 부를 수 있습니다.
 * 공개된 후기만, 최신 공개 순서로 옵니다. 숨김·삭제 후기는 백엔드가 빼고 줍니다.
 */

/** 상세 화면에 한 번에 보여 줄 후기 수 (API 최대 100) */
export const REVIEW_LIST_SIZE = 20;

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

/** 사찰 또는 프로그램 중 하나는 꼭 넘깁니다. 둘 다 넘기면 둘 다 맞는 후기만 옵니다. */
export type ReviewFilter = { templeUuid: string } | { programUuid: string };

export async function getReviews(filter: ReviewFilter, page = 0): Promise<ReviewPage> {
  const query = new URLSearchParams({ page: String(page), size: String(REVIEW_LIST_SIZE) });
  if ("templeUuid" in filter) query.set("templeUuid", filter.templeUuid);
  if ("programUuid" in filter) query.set("programUuid", filter.programUuid);

  const response = await serverApiRequest<ApiResponse<ReviewPage>>(`/api/v1/reviews?${query}`);
  return response.data;
}

/**
 * 상세 화면용 후기 목록. 후기를 못 불러와도 사찰·프로그램 정보는 보여야 하므로 오류를 던지지 않습니다.
 */
export async function getReviewListState(filter: ReviewFilter): Promise<ReviewListState> {
  try {
    const page = await getReviews(filter);
    return { reviews: page.content, totalCount: page.totalElements, loadFailed: false };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[review] 후기 목록을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { reviews: [], totalCount: 0, loadFailed: true };
  }
}
