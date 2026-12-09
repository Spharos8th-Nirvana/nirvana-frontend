"use client";

import Link from "next/link";
import { useComments } from "@/features/community/hooks/useComments";
import { usePostLike } from "@/features/community/hooks/usePostLike";
import type { CommunityComment } from "@/features/community/types/community";
import CommentSection from "@/features/community/components/organisms/CommentSection";
import CommunityArticleNav from "@/features/community/components/molecules/CommunityArticleNav";

type CommunityPostEngagementProps = {
  postUuid: string;
  initialLikeCount: number;
  /** 내가 좋아요를 눌렀는지 (게시글 상세의 likedByMe) */
  initialLiked: boolean;
  /** 글의 댓글 수 (답글 포함) */
  commentCount: number;
  /** 서버에서 받은 댓글 목록 (댓글을 쓰면 서버가 다시 그려 줌) */
  comments: CommunityComment[];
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
  postUuid,
  initialLikeCount,
  initialLiked,
  commentCount,
  comments,
  commentsErrorMessage,
  listHref,
  newerHref,
  olderHref,
}: CommunityPostEngagementProps) {
  const commentForm = useComments(postUuid);
  const { isLiked, likeCount, isPending, errorMessage, needsLogin, handleToggleLike } = usePostLike(
    postUuid,
    initialLikeCount,
    initialLiked,
  );
  const loginHref = `/login?next=${encodeURIComponent(`/community/${postUuid}`)}`;

  return (
    <>
      {/* 본문 아래: 왼쪽 좋아요·댓글 수 / 오른쪽 목록·윗글·아랫글 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pt-2 pb-6">
        <div className="flex items-center gap-5 text-sm">
          <button
            type="button"
            aria-pressed={isLiked}
            onClick={() => void handleToggleLike()}
            disabled={isPending}
            className={`flex items-center gap-1.5 rounded-full px-1 py-1.5 transition-colors disabled:cursor-wait disabled:opacity-60 ${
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
            댓글 {commentCount}
          </span>
        </div>

        <CommunityArticleNav listHref={listHref} newerHref={newerHref} olderHref={olderHref} />

        {errorMessage && (
          <p role="alert" className="w-full text-sm text-error">
            {errorMessage}
            {needsLogin && (
              <Link
                href={loginHref}
                className="ml-2 font-semibold text-primary underline underline-offset-2"
              >
                로그인하기
              </Link>
            )}
          </p>
        )}
      </div>

      <CommentSection
        comments={comments}
        commentCount={commentCount}
        errorMessage={commentsErrorMessage}
        newComment={commentForm.newComment}
        setNewComment={commentForm.setNewComment}
        handleAddComment={commentForm.handleAddComment}
        isSubmitting={commentForm.isPending}
        submitErrorMessage={commentForm.errorMessage}
        loginHref={commentForm.needsLogin ? loginHref : null}
      />
    </>
  );
}
