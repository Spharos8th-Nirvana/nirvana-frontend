import type { ReviewSummary } from "@/features/review/types/review";

/** 후기 상세 주소. 사찰·프로그램 상세 어디서 눌러도 사찰의 후기 상세로 갑니다. */
export function buildReviewDetailHref(review: Pick<ReviewSummary, "templeUuid" | "postUuid">) {
  return `/temples/${encodeURIComponent(review.templeUuid)}/reviews/${encodeURIComponent(review.postUuid)}`;
}

/** 대표 사진 주소로 쓸 수 있는지 (https만) */
export function isReviewThumbnailUrl(value: string | null): value is string {
  return typeof value === "string" && value.startsWith("https://");
}
