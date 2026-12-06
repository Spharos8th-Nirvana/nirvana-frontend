import Link from "next/link";
import type { CommunityNotice } from "@/features/community/data/community-notices";
import type { CommunityPost } from "@/features/community/data/community-posts";

type CommunityPostTableProps = {
  notices: CommunityNotice[];
  posts?: CommunityPost[];
  linkNotices?: boolean;
  /** true면 고정 공지 줄 배경 없이 표시 (공지사항 페이지). '공지' 배지는 어디서나 배경 없이 글자로만 표시 */
  plainPinnedNotices?: boolean;
  emptyMessage: string;
};

const gridClassName = "lg:grid lg:grid-cols-[70px_130px_minmax(320px,1fr)_120px_120px_90px]";
const rowClassName = "flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-3 text-xs lg:gap-0 lg:px-0 lg:py-4 lg:text-center lg:text-sm";
const titleClassName = "order-first w-full min-w-0 text-left text-sm lg:order-none lg:w-auto lg:px-4";

function PostMetadata({ author, date, views }: { author: string; date: string; views: number }) {
  return (
    <>
      <span className="min-w-0 max-w-full wrap-anywhere font-medium text-ink lg:font-normal lg:text-muted">
        {author}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted tabular-nums lg:block">
        <span aria-hidden="true" className="lg:hidden">·</span>
        {date}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted tabular-nums lg:block">
        <span aria-hidden="true" className="lg:hidden">·</span>
        <span><span className="lg:hidden">조회 </span>{views}</span>
      </span>
    </>
  );
}

export default function CommunityPostTable({
  notices,
  posts = [],
  linkNotices = false,
  plainPinnedNotices = false,
  emptyMessage,
}: CommunityPostTableProps) {
  const plainRowClassName = "last:border-b-0 hover:bg-subtle/60";
  const pinnedRowClassName = plainPinnedNotices ? plainRowClassName : "bg-sage-05/40";

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border/70 bg-white">
      <div className="lg:overflow-x-auto">
        <div className="lg:min-w-[900px]">
          <div
            className={`${gridClassName} hidden bg-subtle py-3.5 text-center text-xs font-semibold text-muted`}
          >
            <span>번호</span>
            <span>분류</span>
            <span>제목</span>
            <span>작성자</span>
            <span>날짜</span>
            <span>조회수</span>
          </div>

          {notices.map((notice) => (
            <div
              key={notice.id}
              className={`${gridClassName} ${rowClassName} border-b border-border/60 ${notice.isPinned ? pinnedRowClassName : plainRowClassName}`}
            >
              <span className="hidden lg:block">
                {notice.isPinned ? (
                  <span className="rounded-full px-2.5 py-1 text-xs font-semibold text-primary">
                    공지
                  </span>
                ) : (
                  <span className="text-muted">{notice.id}</span>
                )}
              </span>
              <span className="hidden text-primary lg:block">공지사항</span>
              <span className={`${titleClassName} flex items-start gap-2 leading-5 font-semibold text-ink lg:block`}>
                {notice.isPinned && (
                  <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] leading-4 font-bold text-primary lg:hidden">
                    공지
                  </span>
                )}
                {linkNotices ? (
                  <Link href={`/community/notices/${notice.id}`} className="min-w-0 wrap-anywhere hover:underline">
                    {notice.title}
                  </Link>
                ) : (
                  <span className="min-w-0 wrap-anywhere">{notice.title}</span>
                )}
              </span>
              <PostMetadata author="관리자" date={notice.createdAt} views={notice.views} />
            </div>
          ))}

          {posts.map((post) => (
            <div
              key={post.id}
              className={`${gridClassName} ${rowClassName} border-b border-border/60 text-muted transition-colors last:border-b-0 hover:bg-subtle/60`}
            >
              <span className="hidden lg:block">{post.id}</span>
              <span>{post.category}</span>
              <span className={`${titleClassName} flex items-start gap-2 leading-5 font-medium text-ink`}>
                <Link href={`/community/${post.id}`} className="min-w-0 wrap-anywhere hover:text-primary">
                  {post.title}
                </Link>
                {post.likes >= 10 && (
                  <span className="shrink-0 rounded-full bg-action px-2 py-0.5 text-[11px] leading-4 font-bold text-primary">
                    BEST
                  </span>
                )}
              </span>
              <PostMetadata author={post.nickname} date={post.createdAt} views={post.views} />
            </div>
          ))}

          {posts.length === 0 && (!linkNotices || notices.length === 0) && (
            <div className="py-16 text-center text-sm text-muted">{emptyMessage}</div>
          )}
        </div>
      </div>
    </div>
  );
}
