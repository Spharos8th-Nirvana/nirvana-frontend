import Link from "next/link";
import type { CommunityNotice } from "@/features/community/data/community-notices";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { formatDate } from "@/shared/utils/format-date";

type CommunityPostTableProps = {
  pinnedNotices: CommunityNotice[];
  posts: CommunityPostSummary[];
  /** 첫 줄의 번호. 전체 글 수에서 거꾸로 셉니다. */
  firstNumber: number;
  /** 글이 없거나 불러오지 못했을 때 보일 문구 */
  emptyMessage: string;
};

const gridClassName = "grid grid-cols-[70px_130px_minmax(320px,1fr)_120px_120px_90px]";

/** 좋아요가 이만큼 넘으면 BEST 표시 */
const BEST_LIKE_COUNT = 10;

export default function CommunityPostTable({
  pinnedNotices,
  posts,
  firstNumber,
  emptyMessage,
}: CommunityPostTableProps) {
  return (
    <div className="mt-6 overflow-x-auto">
      <div className="min-w-[900px]">
        <div
          className={`${gridClassName} border-y border-border bg-subtle py-4 text-center text-sm font-semibold text-ink`}
        >
          <span>번호</span>
          <span>분류</span>
          <span>제목</span>
          <span>작성자</span>
          <span>날짜</span>
          <span>조회수</span>
        </div>

        {pinnedNotices.map((notice) => (
          <div
            key={notice.id}
            className={`${gridClassName} items-center border-b border-border bg-subtle py-5 text-center text-sm`}
          >
            <span className="font-semibold text-primary">공지</span>
            <span className="text-primary">공지사항</span>
            <span className="px-4 text-left font-semibold text-ink">{notice.title}</span>
            <span className="text-muted">관리자</span>
            <span className="text-muted">{notice.createdAt}</span>
            <span className="text-muted">{notice.views}</span>
          </div>
        ))}

        {posts.map((post, index) => (
          <div
            key={post.postUuid}
            className={`${gridClassName} items-center border-b border-border py-5 text-center text-sm text-muted`}
          >
            <span>{firstNumber - index}</span>
            <span>{post.categoryName ?? "-"}</span>
            <span className="flex items-center gap-2 px-4 text-left font-medium text-ink">
              <Link href={`/community/${post.postUuid}`} className="hover:text-primary">
                {post.title}
              </Link>
              {post.commentCount > 0 && (
                <span className="shrink-0 text-xs text-primary">
                  <span className="sr-only">댓글 </span>[{post.commentCount}]
                </span>
              )}
              {post.likeCount >= BEST_LIKE_COUNT && (
                <span className="shrink-0 text-xs font-bold text-primary">BEST</span>
              )}
            </span>
            <span>{post.authorName}</span>
            <span>{formatDate(post.publishedAt)}</span>
            <span>{post.viewCount}</span>
          </div>
        ))}

        {posts.length === 0 && (
          <div className="border-b border-border py-16 text-center text-sm text-muted">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}
