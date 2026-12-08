import type { CommunityPostSummary } from "@/features/community/types/community";

/**
 * 최신순 목록에서 이 글의 바로 위(더 최근)·아래(더 예전) 글을 찾습니다.
 * 이전·다음 글 API가 없어 최신 글 목록에서 찾습니다. 목록에 없으면 둘 다 undefined입니다.
 */
export function findAdjacentPosts(latestPosts: CommunityPostSummary[], postUuid: string) {
  const index = latestPosts.findIndex((item) => item.postUuid === postUuid);

  return {
    newer: index > 0 ? latestPosts[index - 1] : undefined,
    older: index >= 0 ? latestPosts[index + 1] : undefined,
  };
}
