import Link from "next/link";
import type { MyPost } from "@/features/community/types/my-post";

type MyPostListProps = {
  posts: MyPost[];
};

/** "2026-11-21T09:10:00" → "2026.11.21" */
function formatPostDate(dateTime: string): string {
  return dateTime.slice(0, 10).replaceAll("-", ".");
}

/** 상태 배지. 공개된 보통 글은 배지가 없습니다. */
function getPostBadges(post: MyPost): string[] {
  const badges: string[] = [];
  if (post.status === "DRAFT") badges.push("임시저장");
  if (post.status === "SCHEDULED") badges.push("공개 예정");
  if (post.hidden) badges.push("숨김");
  return badges;
}

/**
 * 내가 쓴 커뮤니티 글 목록.
 * 공개된 글만 누르면 상세로 갑니다. 임시저장·숨김 글은 상세 화면이 아직 없어 누를 수 없습니다.
 */
export default function MyPostList({ posts }: MyPostListProps) {
  if (posts.length === 0) {
    return (
      <div className="mt-6 rounded-default border border-border bg-surface px-6 py-10 text-center">
        <p className="text-sm text-muted">아직 쓴 글이 없어요.</p>
        <Link
          href="/community"
          className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4"
        >
          커뮤니티 둘러보기
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-6 overflow-hidden rounded-default border border-border bg-surface">
      {posts.map((post) => {
        const badges = getPostBadges(post);
        const canOpen = post.status === "PUBLISHED" && !post.hidden;

        return (
          <li
            key={post.postUuid}
            className="relative border-b border-border p-5 last:border-b-0 has-[a:hover]:bg-subtle"
          >
            <div className="flex flex-wrap items-center gap-2 text-label-13 text-muted">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink-control"
                >
                  {badge}
                </span>
              ))}
              {post.categoryName && <span>{post.categoryName}</span>}
            </div>

            <p className="mt-1 line-clamp-2 font-bold break-keep wrap-anywhere text-ink">
              {canOpen ? (
                // 줄 전체를 누를 수 있게 링크를 줄 크기로 넓힙니다.
                <Link
                  href={`/community/${post.postId}`}
                  className="after:absolute after:inset-0 hover:underline"
                >
                  {post.title}
                </Link>
              ) : (
                post.title
              )}
            </p>

            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
              <span>{formatPostDate(post.publishedAt ?? post.createdAt)}</span>
              <span>조회 {post.viewCount.toLocaleString("ko-KR")}</span>
              <span>좋아요 {post.likeCount.toLocaleString("ko-KR")}</span>
              <span>댓글 {post.commentCount.toLocaleString("ko-KR")}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
