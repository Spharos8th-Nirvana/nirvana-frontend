import { myPosts } from "@/features/community/data/my-posts";
import type { MyPost } from "@/features/community/types/my-post";

/**
 * 내가 쓴 커뮤니티 글 (임시 동작). 백엔드 GET /api/v1/posts/me 기준.
 * 후기(REVIEW) 글은 후기 관리 메뉴에서 보므로 뺍니다. 최근에 쓴 글이 위로 옵니다.
 */
export async function getMyCommunityPosts(): Promise<MyPost[]> {
  return myPosts
    .filter((post) => post.boardCode === "COMMUNITY")
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}
