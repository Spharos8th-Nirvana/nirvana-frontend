"use client";

import { useComments } from "@/features/community/hooks/useComments";
import { usePostLike } from "@/features/community/hooks/usePostLike";
import type { CommunityComment } from "@/features/community/types/community";
import CommentSection from "@/features/community/components/organisms/CommentSection";
import CommunityArticleNav from "@/features/community/components/molecules/CommunityArticleNav";

type CommunityPostEngagementProps = {
  initialLikeCount: number;
  /** 글의 댓글 수 (답글 포함) */
  commentCount: number;
  initialComments: CommunityComment[];
  /** 댓글을 불러오지 못했을 때 보일 문구 */
  commentsErrorMessage: string | null;
  /** 목록 주소 */
  listHref: string;
  /** 윗글(더 최근 글) 주소. 없으면 null */
  newerHref: string | null;
  /** 아랫글(더 예전 글) 주소. 없으면 null */
  olderHref: string | null;
};

export default function CommunityPostEngagement({
  initialLikeCount,
  commentCount,
  initialComments,
  commentsErrorMessage,
  listHref,
  newerHref,
  olderHref,
}: CommunityPostEngagementProps) {
  const { comments, addedCount, newComment, setNewComment, handleAddComment } =
    useComments(initialComments);
  const { isLiked, likeCount, handleToggleLike } = usePostLike(initialLikeCount);
  const totalCommentCount = commentCount + addedCount;

  return (
    <>
      {/* 본문 아래: 왼쪽 좋아요·댓글 수 / 오른쪽 목록·윗글·아랫글 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pt-2 pb-6">
        <div className="flex items-center gap-5 text-sm">
          <button
            type="button"
            aria-pressed={isLiked}
            onClick={handleToggleLike}
            className={`flex items-center gap-1.5 rounded-full px-1 py-1.5 transition-colors ${
              isLiked ? "font-semibold text-[#C0533F]" : "text-muted hover:text-ink"
            }`}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={isLiked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
            좋아요 {likeCount}
          </button>

          <span className="flex items-center gap-1.5 text-muted">
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
            </svg>
            댓글 {totalCommentCount}
          </span>
        </div>

        <CommunityArticleNav listHref={listHref} newerHref={newerHref} olderHref={olderHref} />
      </div>

      <CommentSection
        comments={comments}
        commentCount={totalCommentCount}
        errorMessage={commentsErrorMessage}
        newComment={newComment}
        setNewComment={setNewComment}
        handleAddComment={handleAddComment}
      />
    </>
  );
}
