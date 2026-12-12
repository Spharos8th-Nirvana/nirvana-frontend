import { z } from "zod";
import type { ReviewSummary } from "@/features/review/types/review";

/** 후기 게시판 코드. 게시글 상세 응답의 boardCode로 후기 글인지 구분합니다. */
export const REVIEW_BOARD_CODE = "REVIEW";

/** 후기 상세 주소의 `from` 값: 프로그램 상세에서 들어옴 */
const FROM_PROGRAM = "program";
/** 후기 상세 주소의 `from` 값: 마이페이지 후기 관리에서 들어옴 */
const FROM_MY_REVIEWS = "mypage";

/**
 * 후기 상세 주소. 사찰·프로그램 상세 어디서 눌러도 사찰의 후기 상세로 갑니다.
 * 프로그램 상세에서 만들 때는 fromProgram을 넘겨, 후기 상세의 "목록으로"가 그 프로그램으로 돌아오게 합니다.
 */
export function buildReviewDetailHref(
  review: Pick<ReviewSummary, "templeUuid" | "postUuid">,
  fromProgram?: string,
) {
  const href = `/temples/${encodeURIComponent(review.templeUuid)}/reviews/${encodeURIComponent(review.postUuid)}`;
  if (!fromProgram) return href;
  return `${href}?${new URLSearchParams({ from: FROM_PROGRAM, program: fromProgram })}`;
}

/** 마이페이지 후기 관리에서 여는 후기 상세 주소. "목록으로"가 후기 관리로 돌아옵니다. */
export function buildMyReviewDetailHref(review: Pick<ReviewSummary, "templeUuid" | "postUuid">) {
  return `${buildReviewDetailHref(review)}?${new URLSearchParams({ from: FROM_MY_REVIEWS })}`;
}

/** 후기 상세 주소의 검색값 (Next가 넘겨 주는 그대로) */
export type ReviewDetailSearchParams = Record<string, string | string[] | undefined>;

/**
 * 프로그램 상세에서 들어왔으면 그 프로그램 UUID, 아니면 null.
 * 주소 값은 누구나 바꿀 수 있어서 from=program이고 program이 uuid 하나일 때만 믿습니다.
 */
export function getReviewOriginProgram(searchParams: ReviewDetailSearchParams): string | null {
  const { from, program } = searchParams;
  if (from === FROM_PROGRAM && typeof program === "string" && z.uuid().safeParse(program).success) {
    return program;
  }
  return null;
}

/**
 * 후기 상세 "목록으로"가 돌아갈 곳.
 * - 마이페이지 후기 관리에서 왔으면 → 후기 관리
 * - 프로그램 상세에서 왔으면 → 그 프로그램 상세의 후기 구역. 보던 후기(review)를 붙여 그 카드가 보이게 엽니다.
 * - 그 외(출발 정보 없음, 값이 잘못됨) → 사찰 상세의 후기 구역
 */
export function resolveReviewListHref(
  templeUuid: string,
  searchParams: ReviewDetailSearchParams,
  postUuid: string,
) {
  if (searchParams.from === FROM_MY_REVIEWS) {
    return "/mypage/reviews";
  }
  const program = getReviewOriginProgram(searchParams);
  if (program) {
    return `/programs/${encodeURIComponent(program)}?${new URLSearchParams({ review: postUuid })}#reviews`;
  }
  return `/temples/${encodeURIComponent(templeUuid)}#reviews`;
}

/** 대표 사진 주소로 쓸 수 있는지 (https만) */
export function isReviewThumbnailUrl(value: string | null): value is string {
  return typeof value === "string" && value.startsWith("https://");
}
