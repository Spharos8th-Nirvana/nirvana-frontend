import type { CommunityPostSort } from "@/features/community/types/community";

/** 제목 검색어 최대 길이 (API 규칙) */
export const KEYWORD_MAX_LENGTH = 50;

/**
 * 커뮤니티 목록 주소의 조건. 예: /community?category=…&keyword=템플&sort=likes&page=2
 * 화면의 쪽 번호는 1부터, API의 page는 0부터입니다.
 */
export type CommunityListQuery = {
  /** 카테고리 UUID. null이면 전체 */
  category: string | null;
  keyword: string;
  sort: "latest" | "likes";
  /** 1부터 */
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

function getFirst(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** 주소의 검색 조건을 읽습니다. 잘못된 값은 기본값으로 바꿉니다. */
export function parseCommunityListQuery(searchParams: SearchParams): CommunityListQuery {
  const page = Number(getFirst(searchParams.page));

  return {
    category: getFirst(searchParams.category) || null,
    keyword: getFirst(searchParams.keyword).trim().slice(0, KEYWORD_MAX_LENGTH),
    sort: getFirst(searchParams.sort) === "likes" ? "likes" : "latest",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** 조건으로 목록 주소를 만듭니다. 기본값(전체·최신순·1쪽)은 주소에서 뺍니다. */
export function buildCommunityListHref(query: CommunityListQuery): string {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.keyword) params.set("keyword", query.keyword);
  if (query.sort === "likes") params.set("sort", "likes");
  if (query.page > 1) params.set("page", String(query.page));

  const search = params.toString();
  return search ? `/community?${search}` : "/community";
}

/** 화면 정렬 값 → API sortBy */
export function toApiSort(sort: CommunityListQuery["sort"]): CommunityPostSort {
  return sort === "likes" ? "LIKES" : "LATEST";
}
