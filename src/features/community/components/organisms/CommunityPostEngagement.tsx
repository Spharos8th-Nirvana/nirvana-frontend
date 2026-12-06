"use client";

import { useState } from "react";
import { useAuth } from "@/shared/hooks/useAuth";
import LoginPrompt from "@/features/community/components/molecules/LoginPrompt";
import CommunityArticleNav from "@/features/community/components/molecules/CommunityArticleNav";
import { useComments } from "@/features/community/hooks/useComments";
import { usePostLike } from "@/features/community/hooks/usePostLike";
import CommentSection from "@/features/community/components/organisms/CommentSection";
import { COMMENT_INPUT_ID } from "@/features/community/utils/comment-anchor";

type CommunityPostEngagementProps = {
  postId: number;
  initialLikeCount: number;
  /** 목록 주소 */
  listHref: string;
  /** 윗글(목록에서 위 = 더 최근 글) 주소. 없으면 흐리게 */
  newerHref: string | null;
  /** 아랫글(목록에서 아래 = 더 예전 글) 주소. 없으면 흐리게 */
  olderHref: string | null;
};

const actionClassName =
  "flex items-center gap-1.5 rounded-full px-1 py-1.5 text-sm transition-colors";
/**
 * 본문 아래: 왼쪽 ♡ 좋아요 · 댓글 쓰기 (grounz 구성) / 오른쪽 목록 · ▲윗글 ▼아랫글 (dmitory 구성)
 * 그 아래 댓글 영역
 */
export default function CommunityPostEngagement({
  postId,
  initialLikeCount,
  listHref,
  newerHref,
  olderHref,
}: CommunityPostEngagementProps) {
  const { comments, newComment, setNewComment, handleAddComment, handleAddReply } =
    useComments(postId);
  const { isLiked, likeCount, handleToggleLike } = usePostLike(initialLikeCount);
  const { isLoggedIn } = useAuth();
  const [likePromptOpen, setLikePromptOpen] = useState(false);

  // "댓글 쓰기": 아래 입력칸으로 이동해서 바로 쓸 수 있게
  const goToCommentInput = () => {
    const input = document.getElementById(COMMENT_INPUT_ID);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    input?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-8">
        <div className="flex items-center gap-5">
          <span className="relative">
            <button
              type="button"
              aria-pressed={isLiked}
              // 로그인하지 않았으면 좋아요 대신 로그인 안내
              onClick={() => (isLoggedIn ? handleToggleLike() : setLikePromptOpen(true))}
              className={`${actionClassName} ${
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
            <LoginPrompt
              open={likePromptOpen}
              onClose={() => setLikePromptOpen(false)}
              action="좋아요를 누를"
            />
          </span>

          <button
            type="button"
            onClick={goToCommentInput}
            className={`${actionClassName} text-muted hover:text-ink`}
          >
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
            댓글 쓰기
          </button>
        </div>

        <CommunityArticleNav listHref={listHref} newerHref={newerHref} olderHref={olderHref} />
      </div>

      <CommentSection
        comments={comments}
        onGoToCommentInput={goToCommentInput}
        newComment={newComment}
        setNewComment={setNewComment}
        handleAddComment={handleAddComment}
        handleAddReply={handleAddReply}
      />
    </>
  );
}
