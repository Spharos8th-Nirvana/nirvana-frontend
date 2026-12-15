import type { MyPost } from "@/features/community/types/my-post";
import { getPostBadges, getPostDate } from "@/features/community/utils/my-post";
import { formatViewCount } from "@/features/community/utils/format-view-count";

type MyPostListProps = {
  posts: MyPost[];
  onSelect: (post: MyPost) => void;
};

/** 넓은 화면(md, 768px~)에서 머리글과 각 줄이 같은 칸 너비를 씁니다. 그보다 좁으면 카드 모양입니다. */
const gridClassName =
  "md:grid md:grid-cols-[112px_minmax(0,1fr)_96px_64px] md:items-center md:gap-x-4";

/**
 * 내가 쓴 커뮤니티 글 목록 (게시판 모양: 분류 / 제목 [댓글 수] / 날짜 / 조회).
 * 줄을 누르면 오른쪽 패널에서 글을 미리 봅니다. (임시저장·숨김 글 포함)
 */
export default function MyPostList({ posts, onSelect }: MyPostListProps) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
      {/* 머리글은 넓은 화면에서만 보입니다. */}
      <div
        className={`${gridClassName} hidden border-b border-border bg-subtle px-4 py-3 text-sm font-semibold text-ink md:grid`}
      >
        <span>분류</span>
        <span>제목</span>
        <span className="text-center">날짜</span>
        <span className="text-center">조회</span>
      </div>

      <ul>
        {posts.map((post) => {
          const badges = getPostBadges(post);

          return (
            <li
              key={post.postUuid}
              className={`${gridClassName} relative flex flex-col gap-1 border-b border-border px-4 py-4 text-sm transition last:border-b-0 hover:bg-subtle`}
            >
              <span className="text-xs text-muted md:text-sm">{post.categoryName ?? "-"}</span>

              <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="shrink-0 rounded-full bg-subtle px-2 py-0.5 text-xs font-medium text-ink-control"
                  >
                    {badge}
                  </span>
                ))}
                {/* 줄 전체를 누를 수 있게 버튼을 줄 크기로 넓힙니다. (예약 내역 목록과 같은 방식) */}
                <button
                  type="button"
                  onClick={() => onSelect(post)}
                  className="min-w-0 text-left font-medium break-keep wrap-anywhere text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary focus-visible:after:ring-inset"
                >
                  {post.title}
                  {/* 댓글이 있으면 제목 옆에 [3] */}
                  {post.commentCount > 0 && (
                    <span className="ml-1 font-semibold text-primary">
                      <span aria-hidden="true">[{post.commentCount.toLocaleString("ko-KR")}]</span>
                      <span className="sr-only">
                        , 댓글 {post.commentCount.toLocaleString("ko-KR")}개
                      </span>
                    </span>
                  )}
                </button>
              </span>

              {/* 휴대폰: 날짜·조회를 한 줄로 / 넓은 화면: 각자 칸에 */}
              <span className="text-xs text-muted md:text-center md:text-sm">
                {getPostDate(post)}
                <span className="md:hidden"> · 조회 {formatViewCount(post.viewCount)}</span>
              </span>
              <span className="hidden text-center text-muted md:block">
                {formatViewCount(post.viewCount)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
