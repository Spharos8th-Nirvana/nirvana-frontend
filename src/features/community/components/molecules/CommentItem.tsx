"use client";

import { useEffect, useRef, useState } from "react";
import type { CommunityComment } from "@/features/community/types/comment";
import { COMMENT_CONTENT_PREFIX, REPLY_INPUT_PREFIX } from "@/features/community/utils/comment-anchor";
import { formatDateTime } from "@/features/community/utils/format-date";
import CommentAvatar from "@/features/community/components/atoms/CommentAvatar";
import CommentForm from "@/features/community/components/molecules/CommentForm";
import ReportMenu from "@/features/community/components/molecules/ReportMenu";
import LoginPrompt from "@/features/community/components/molecules/LoginPrompt";
import { useAuth } from "@/shared/hooks/useAuth";

type CommentItemProps = {
  comment: CommunityComment;
  comments: CommunityComment[];
  /** 등록된 답글 번호 */
  onReply: (parent: CommunityComment, content: string) => number | null;
};

/**
 * 댓글 한 개: 이름·시간 + ⋮(신고) / 내용 / ♡ 좋아요 · 답글 쓰기 (grounz 구성 참고)
 * 답글은 아래에 들여써서 이어 붙입니다. 좋아요 수는 API가 없어 화면에서만 셉니다(목업).
 */
export default function CommentItem({ comment, comments, onReply }: CommentItemProps) {
  const [liked, setLiked] = useState(false);
  const replyButtonRef = useRef<HTMLButtonElement>(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const { isLoggedIn } = useAuth();
  // 로그인하지 않았을 때 어떤 행동의 안내를 띄웠는지
  const [prompt, setPrompt] = useState<"like" | "reply" | null>(null);

  const replyInputId = `${REPLY_INPUT_PREFIX}${comment.id}`;

  useEffect(() => {
    if (!isLoggedIn || window.location.hash !== `#${replyInputId}`) return;

    // 로그인 화면에서 돌아온 뒤 대상 답글창을 열고, 입력칸의 autoFocus로 커서를 놓습니다.
    const frame = window.requestAnimationFrame(() => setReplyOpen(true));
    return () => window.cancelAnimationFrame(frame);
  }, [isLoggedIn, replyInputId]);

  const replies = comments.filter((reply) => reply.parentId === comment.id);
  const depth = Math.min(comment.depth, 2);

  const cancelReply = () => {
    setReplyOpen(false);
    replyButtonRef.current?.focus();
  };

  const submitReply = () => {
    const replyId = onReply(comment, replyText);
    if (replyId === null) return;

    setReplyText("");
    setReplyOpen(false);
  };

  return (
    <div className={depth === 0 ? "border-b border-border/60 py-6 last:border-b-0" : "pt-5"}>
      <div className="flex items-start gap-3">
        <CommentAvatar nickname={comment.nickname} depth={depth} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold text-ink">{comment.nickname}</span>
              <span aria-hidden="true" className="text-xs text-muted">
                ·
              </span>
              <span className="text-xs text-muted">{formatDateTime(comment.createdAt)}</span>
            </div>
            <ReportMenu targetLabel="댓글" size="sm" />
          </div>

          <p
            id={`${COMMENT_CONTENT_PREFIX}${comment.id}`}
            tabIndex={-1}
            className="mt-1 scroll-mt-28 rounded-sm text-sm leading-7 text-ink break-keep focus:outline-2 focus:outline-offset-4 focus:outline-primary"
          >
            {comment.content}
          </p>

          <div className="relative mt-1.5 flex items-center gap-4 text-xs text-muted">
            <button
              type="button"
              aria-pressed={liked}
              onClick={() => (isLoggedIn ? setLiked((value) => !value) : setPrompt("like"))}
              className={`flex items-center gap-1.5 transition-colors ${
                liked ? "font-semibold text-[#C0533F]" : "hover:text-ink"
              }`}
            >
              <svg
                aria-hidden="true"
                width={14}
                height={14}
                viewBox="0 0 24 24"
                fill={liked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
              </svg>
              좋아요{liked ? " 1" : ""}
            </button>
            <button
              type="button"
              ref={replyButtonRef}
              aria-expanded={replyOpen}
              onClick={() => (isLoggedIn ? setReplyOpen((value) => !value) : setPrompt("reply"))}
              className="flex items-center gap-1.5 transition-colors hover:text-ink"
            >
              <svg
                aria-hidden="true"
                width={14}
                height={14}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
              </svg>
              답글 쓰기
            </button>
            <LoginPrompt
              open={prompt !== null}
              onClose={() => setPrompt(null)}
              returnAnchor={prompt === "reply" ? replyInputId : undefined}
              action={prompt === "reply" ? "답글을 쓸" : "좋아요를 누를"}
            />
          </div>

          {replyOpen && (
            <div className="mt-3">
              <CommentForm
                compact
                autoFocus
                inputId={replyInputId}
                newComment={replyText}
                setNewComment={setReplyText}
                handleAddComment={submitReply}
                placeholder={`${comment.nickname}님에게 답글 쓰기`}
                onCancel={cancelReply}
              />
            </div>
          )}
        </div>
      </div>

      {replies.length > 0 && (
        // 답글: 왼쪽에 연한 선을 두고 한 단계 들여씀 (3단계부터는 같은 깊이로)
        <div
          className={depth < 2 ? "mt-1 ml-4 border-l-2 border-sage-05 pl-5 sm:ml-5 sm:pl-6" : ""}
        >
          {replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} comments={comments} onReply={onReply} />
          ))}
        </div>
      )}
    </div>
  );
}
