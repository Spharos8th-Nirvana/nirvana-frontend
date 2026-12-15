import Link from "next/link";
import { CommentIcon, HeartIcon } from "@/features/community/components/atoms/CommunityIcons";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { formatViewCount } from "@/features/community/utils/format-view-count";
import { formatDate } from "@/shared/utils/format-date";

type CommunityPostTableProps = {
  /** 목록 위에 보일 최신 공지 (공지 고정 API가 생기기 전까지) */
  notices?: CommunityPostSummary[];
  posts: CommunityPostSummary[];
  /** 첫 줄의 번호. 전체 글 수에서 거꾸로 셉니다. */
  firstNumber: number;
  /** 글이 없거나 불러오지 못했을 때 보일 문구 */
  emptyMessage: string;
  /** 글 상세 주소. 공지사항 목록은 /community/notices/{uuid} */
  postHrefOf?: (postUuid: string) => string;
  /** 분류 칸에 모든 글이 같은 이름을 보일 때 (공지사항 목록은 "공지사항") */
  categoryLabel?: string;
  /** 제목 옆에 댓글 수·좋아요 수를 보일지 (공지사항 목록은 숨김) */
  showEngagement?: boolean;
};

/** 넓은 화면(lg)에서만 표, 좁은 화면에서는 제목 아래에 작성자·날짜·조회수를 한 줄로 */
const gridClassName = "lg:grid lg:grid-cols-[70px_130px_minmax(320px,1fr)_120px_120px_90px]";
const rowClassName =
  "flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border/60 px-4 py-3 text-xs last:border-b-0 lg:gap-0 lg:px-0 lg:py-4 lg:text-center lg:text-sm";
const titleClassName =
  "order-first flex w-full min-w-0 items-start gap-2 text-left text-sm leading-5 lg:order-none lg:w-auto lg:px-4";

/** 좋아요가 이만큼 넘으면 BEST 표시 */
const BEST_LIKE_COUNT = 150;

function defaultPostHref(postUuid: string): string {
  return `/community/${postUuid}`;
}

/** 작성자·날짜·조회수. 좁은 화면에서는 가운뎃점으로 나눕니다. */
function PostMetadata({ post }: { post: CommunityPostSummary }) {
  return (
    <>
      <span className="max-w-full min-w-0 font-medium wrap-anywhere text-ink lg:font-normal lg:text-muted">
        {post.authorName}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted tabular-nums lg:block">
        <span aria-hidden="true" className="lg:hidden">
          ·
        </span>
        {formatDate(post.publishedAt)}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted tabular-nums lg:block">
        <span aria-hidden="true" className="lg:hidden">
          ·
        </span>
        <span>
          <span className="lg:hidden">조회 </span>
          {formatViewCount(post.viewCount)}
        </span>
      </span>
    </>
  );
}

export default function CommunityPostTable({
  notices = [],
  posts,
  firstNumber,
  emptyMessage,
  postHrefOf = defaultPostHref,
  categoryLabel,
  showEngagement = true,
}: CommunityPostTableProps) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border/70 bg-white">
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
        <div key={notice.postUuid} className={`${gridClassName} ${rowClassName} bg-sage-05/40`}>
          <span className="hidden text-xs font-semibold text-primary lg:block">공지</span>
          <span className="hidden text-primary lg:block">공지사항</span>
          <span className={`${titleClassName} font-semibold text-ink lg:block`}>
            <span className="shrink-0 text-[11px] leading-5 font-bold text-primary lg:hidden">
              공지
            </span>
            <Link
              href={`/community/notices/${notice.postUuid}?from=community`}
              className="min-w-0 break-keep wrap-anywhere hover:underline"
            >
              {notice.title}
            </Link>
          </span>
          <PostMetadata post={notice} />
        </div>
      ))}

      {posts.map((post, index) => (
        <div
          key={post.postUuid}
          className={`${gridClassName} ${rowClassName} text-muted transition-colors hover:bg-subtle/60`}
        >
          <span className="hidden tabular-nums lg:block">{firstNumber - index}</span>
          {/* 모든 글이 같은 분류(공지사항 목록)면 좁은 화면에서는 숨깁니다. */}
          <span className={categoryLabel ? "hidden lg:block" : "text-primary lg:text-muted"}>
            {categoryLabel ?? post.categoryName ?? "-"}
          </span>
          <span className={`${titleClassName} font-medium text-ink`}>
            <Link
              href={postHrefOf(post.postUuid)}
              className="min-w-0 break-keep wrap-anywhere hover:text-primary"
            >
              {post.title}
            </Link>
            {showEngagement && (
              <span className="flex shrink-0 items-center gap-2.5 text-xs leading-5 font-normal text-muted tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <CommentIcon size={14} />
                  <span className="sr-only">댓글</span>
                  {post.commentCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  <HeartIcon size={14} />
                  <span className="sr-only">좋아요</span>
                  {post.likeCount}
                </span>
              </span>
            )}
            {post.likeCount >= BEST_LIKE_COUNT && (
              <span className="shrink-0 rounded-full bg-action px-2 py-0.5 text-[11px] leading-4 font-bold text-primary">
                BEST
              </span>
            )}
          </span>
          <PostMetadata post={post} />
        </div>
      ))}

      {posts.length === 0 && (
        <div className="py-16 text-center text-sm text-muted">{emptyMessage}</div>
      )}
    </div>
  );
}
