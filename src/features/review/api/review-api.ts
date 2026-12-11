import "server-only";

import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import { serverApiData, type ApiResponse, type PageResponse } from "@/lib/api/api-response";
import type {
  CreateReviewRequest,
  CreateReviewResponse,
  MyReviewSummary,
  ReviewWritten,
  UpdateReviewRequest,
} from "@/features/review/types/review";

/**
 * 마이페이지 후기 API (서버에서만 부름, 로그인 필요). 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙입니다.
 * 내 후기인지, 쓸 수 있는 예약인지는 백엔드가 확인합니다.
 */

/** 작성 여부를 한 번에 물을 수 있는 예약 수 (API 규칙 1~50개) */
const WRITTEN_CHECK_MAX = 50;

/** 내가 쓴 후기 (최근에 쓴 순서, 최대 100개) */
export async function getMyReviews(): Promise<MyReviewSummary[]> {
  const page = await serverApiData<PageResponse<MyReviewSummary>>("/api/v1/reviews/me?size=100");
  return page.content;
}

/** 넘긴 예약 중 이미 후기를 쓴(삭제한 후기 포함) 예약 UUID */
export async function getWrittenBookingUuids(bookingUuids: string[]): Promise<Set<string>> {
  const written = new Set<string>();

  for (let start = 0; start < bookingUuids.length; start += WRITTEN_CHECK_MAX) {
    const query = new URLSearchParams({
      bookingUuids: bookingUuids.slice(start, start + WRITTEN_CHECK_MAX).join(","),
    });
    const items = await serverApiData<ReviewWritten[]>(`/api/v1/reviews/written?${query}`);
    for (const item of items) {
      if (item.written) written.add(item.bookingUuid);
    }
  }

  return written;
}

/** 후기 등록. 예약 한 건에 하나만 쓸 수 있습니다. */
export async function createReview(request: CreateReviewRequest): Promise<CreateReviewResponse> {
  const response = await serverApiRequest<ApiResponse<CreateReviewResponse>>("/api/v1/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!response.success || response.data === null) {
    throw new ApiError("Backend API returned no data.", 502);
  }
  return response.data;
}

/** 후기 수정 (작성자 본인만, 백엔드가 최종 확인) */
export async function updateReview(postUuid: string, request: UpdateReviewRequest): Promise<void> {
  await serverApiRequest<ApiResponse<unknown>>(`/api/v1/reviews/${encodeURIComponent(postUuid)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
}

/** 후기 삭제 (작성자 본인과 ADMIN만, 삭제 표시만 함). 응답 본문 없이 204가 옵니다. */
export async function deleteReview(postUuid: string): Promise<void> {
  await serverApiRequest<void>(`/api/v1/reviews/${encodeURIComponent(postUuid)}`, {
    method: "DELETE",
  });
}
