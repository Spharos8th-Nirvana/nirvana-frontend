import type { MyPost } from "@/features/community/types/my-post";

/** "2026-11-21T09:10:00" → "2026.11.21" */
export function formatPostDate(dateTime: string): string {
  return dateTime.slice(0, 10).replaceAll("-", ".");
}

/** 목록·패널에 보여 줄 날짜 (공개된 날, 임시저장은 쓴 날) */
export function getPostDate(post: MyPost): string {
  return formatPostDate(post.publishedAt ?? post.createdAt);
}

/** 상태 배지. 공개된 보통 글은 배지가 없습니다. */
export function getPostBadges(post: MyPost): string[] {
  const badges: string[] = [];
  if (post.status === "DRAFT") badges.push("임시저장");
  if (post.status === "SCHEDULED") badges.push("공개 예정");
  if (post.hidden) badges.push("숨김");
  return badges;
}

/** 커뮤니티 글 상세 페이지를 열 수 있는 글 (공개됐고 숨겨지지 않은 글) */
export function canOpenInCommunity(post: MyPost): boolean {
  return post.status === "PUBLISHED" && !post.hidden;
}
