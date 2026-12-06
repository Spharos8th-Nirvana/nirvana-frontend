"use client";

import { useState } from "react";
import PostLoginLink from "@/features/community/components/atoms/PostLoginLink";
import { COMMENT_INPUT_ID } from "@/features/community/utils/comment-anchor";
import LoginPrompt from "@/features/community/components/molecules/LoginPrompt";

type CommentFormProps = {
  newComment: string;
  setNewComment: (value: string) => void;
  handleAddComment: () => void;
  /** 입력칸 id. "댓글 쓰기"를 누르면 이 칸으로 이동합니다 */
  inputId?: string;
  placeholder?: string;
  submitLabel?: string;
  /** 답글 입력처럼 작게 */
  compact?: boolean;
  autoFocus?: boolean;
  onCancel?: () => void;
  /** 로그인하지 않았을 때: 입력 대신 로그인 안내 */
  locked?: boolean;
};

// 댓글(또는 답글) 입력: 입력칸 아래 오른쪽에 작은 등록 버튼
export default function CommentForm({
  newComment,
  setNewComment,
  handleAddComment,
  inputId,
  placeholder = "댓글을 입력해 주세요.",
  submitLabel = "등록",
  compact = false,
  autoFocus = false,
  onCancel,
  locked = false,
}: CommentFormProps) {
  const [promptOpen, setPromptOpen] = useState(false);

  if (locked) {
    const returnAnchor = inputId === COMMENT_INPUT_ID ? inputId : undefined;
    return (
      <div className={`relative ${compact ? "" : "mb-6"}`}>
        <label htmlFor={inputId} className="sr-only">
          로그인 후 댓글을 쓸 수 있어요
        </label>
        <textarea
          id={inputId}
          readOnly
          rows={compact ? 1 : 2}
          placeholder="로그인 후 댓글을 쓸 수 있어요."
          onClick={() => setPromptOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") setPromptOpen(true);
          }}
          className="block w-full scroll-mt-28 cursor-pointer resize-none rounded-2xl border border-border bg-subtle px-4 py-3.5 text-sm leading-6 text-ink outline-none placeholder:text-muted focus:border-primary"
        />
        <div className="relative mt-2 flex justify-end">
          <PostLoginLink
            returnAnchor={returnAnchor}
            className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          />
        </div>
        <div className="absolute top-12 left-0">
          <div className="relative">
            <LoginPrompt
              open={promptOpen}
              onClose={() => setPromptOpen(false)}
              action="댓글을 쓸"
              returnAnchor={returnAnchor}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleAddComment();
      }}
      className={compact ? "" : "mb-6"}
    >
      <label htmlFor={inputId} className="sr-only">
        {placeholder}
      </label>
      <textarea
        id={inputId}
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
        onKeyDown={(event) => {
          // Enter = 등록, Shift+Enter = 줄바꿈
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            handleAddComment();
          }
          if (event.key === "Escape") onCancel?.();
        }}
        placeholder={placeholder}
        rows={compact ? 1 : 2}
        autoFocus={autoFocus}
        className={`block w-full scroll-mt-28 resize-none rounded-2xl border border-border bg-background px-4 text-sm leading-6 text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-white ${
          compact ? "py-2.5" : "py-3.5"
        }`}
      />

      <div className="mt-2 flex items-center justify-end gap-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink"
          >
            취소
          </button>
        )}
        <button
          type="submit"
          disabled={!newComment.trim()}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
