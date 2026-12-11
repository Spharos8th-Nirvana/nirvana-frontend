import "server-only";

import { serverApiData, type PageResponse } from "@/lib/api/api-response";
import { COMMUNITY_BOARD_CODE } from "@/features/community/api/community-api";
import type { MyPost } from "@/features/community/types/my-post";

/**
 * 내가 쓴 글 API (서버에서만 부름, 로그인 필요). GET /api/v1/posts/me
 * 최근에 쓴 순서로 오고, 임시저장·숨김 글은 포함, 삭제한 글은 빠집니다.
 */

/** 한 번에 불러올 글 수 (API 최대 100) */
const MY_POSTS_SIZE = 100;

/**
 * 내가 쓴 커뮤니티 글 (최근 100개 중).
 * 후기(REVIEW) 글도 함께 오지만 후기 관리 메뉴에서 보므로 뺍니다. (API에 게시판 거르기 조건이 없음)
 */
export async function getMyCommunityPosts(): Promise<MyPost[]> {
  const page = await serverApiData<PageResponse<MyPost>>(`/api/v1/posts/me?size=${MY_POSTS_SIZE}`);
  return page.content.filter((post) => post.boardCode === COMMUNITY_BOARD_CODE);
}
