"use client";

import { useComments } from "@/features/community/hooks/useComments";
import { usePostLike } from "@/features/community/hooks/usePostLike";
import type { CommunityComment } from "@/features/community/types/community";
import CommentSection from "@/features/community/components/organisms/CommentSection";

type CommunityPostEngagementProps = {
  initialLikeCount: number;
  /** 글의 댓글 수 (답글 포함) */
  commentCount: number;
  initialComments: CommunityComment[];
  /** 댓글을 불러오지 못했을 때 보일 문구 */
  commentsErrorMessage: string | null;
};

export default function CommunityPostEngagement({
  initialLikeCount,
  commentCount,
  initialComments,
  commentsErrorMessage,
}: CommunityPostEngagementProps) {
  const { comments, addedCount, newComment, setNewComment, handleAddComment } =
    useComments(initialComments);
  const { isLiked, likeCount, handleToggleLike } = usePostLike(initialLikeCount);
  const totalCommentCount = commentCount + addedCount;

  return (
    <>
      <div className="flex justify-center gap-8 border-b border-border py-6 text-sm text-muted">
        <button
          type="button"
          aria-pressed={isLiked}
          onClick={handleToggleLike}
          className={`relative z-10 flex cursor-pointer items-center gap-2 rounded-sm border border-border px-4 py-2 transition-colors ${
            isLiked
              ? "border-primary font-semibold text-primary"
              : "text-muted hover:border-primary hover:text-primary"
          }`}
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={isLiked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
          </svg>
          <span>좋아요 {likeCount}</span>
        </button>

        <span className="flex items-center">댓글 {totalCommentCount}</span>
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
