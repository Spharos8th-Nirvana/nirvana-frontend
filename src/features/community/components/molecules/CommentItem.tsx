"use client";

import Link from "next/link";
import type { CommunityComment } from "@/features/community/types/community";
import { formatDateTime } from "@/shared/utils/format-date";
import CommentAvatar from "@/features/community/components/atoms/CommentAvatar";
import LikeHeart from "@/features/community/components/atoms/LikeHeart";
import { useCommentEdit } from "@/features/community/hooks/useCommentEdit";
import { useCommentLike } from "@/features/community/hooks/useCommentLike";
import { COMMENT_MAX_LENGTH } from "@/features/community/utils/validate-comment";

type CommentItemProps = {
  comment: CommunityComment;
  /** 댓글이 달린 글 (수정·삭제 뒤 글 상세를 다시 그릴 때 씀) */
  postUuid: string;
  /** 로그인이 필요할 때 보낼 로그인 화면 주소 */
  loginHref: string;
};

/** 댓글 아래 작은 글자 버튼 (수정·삭제·취소) */
const textButtonClassName =
  "cursor-pointer rounded-full px-2.5 py-1 text-xs text-muted transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60";

/** 실패 문구. 로그인이 필요하면 로그인 링크를 붙입니다. */
function CommentError({
  message,
  loginHref,
}: {
  message: string | null;
  loginHref: string | null;
}) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className="mt-2 text-xs text-error">
      {message}
      {loginHref && (
        <Link
          href={loginHref}
          className="ml-2 font-semibold text-primary underline underline-offset-2"
        >
          로그인하기
        </Link>
      )}
    </p>
  );
}

/** 볼 수 있는 댓글 한 개: 작성자·날짜·내용, 좋아요, (내 댓글이면) 수정·삭제 */
function CommentBody({
  comment,
  postUuid,
  loginHref,
  depth,
}: CommentItemProps & { depth: number }) {
  const content = comment.content ?? "";
  const like = useCommentLike(comment.commentUuid, comment.likeCount, comment.likedByMe);
  const edit = useCommentEdit(postUuid, comment.commentUuid, content);

  return (
    <div className="flex items-start gap-3">
      <CommentAvatar nickname={comment.authorName} depth={depth} />

      <div className="min-w-0 flex-1">
        {/* 위: 작성자·날짜 / 오른쪽 끝에 (내 댓글이면) 수정·삭제 */}
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm font-semibold text-ink">{comment.authorName}</span>
          <span className="text-xs text-muted">{formatDateTime(comment.createdAt)}</span>
          {comment.mine && !edit.isEditing && (
            <span className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={edit.startEdit}
                disabled={edit.isPending}
                className={`${textButtonClassName} hover:text-ink`}
              >
                수정
              </button>
              <button
                type="button"
                onClick={edit.handleDelete}
                disabled={edit.isPending}
                className={`${textButtonClassName} hover:text-error`}
              >
                {edit.isPending ? "삭제 중…" : "삭제"}
              </button>
            </span>
          )}
        </div>

        {edit.isEditing ? (
          <div>
            <textarea
              value={edit.draft}
              onChange={(event) => edit.setDraft(event.target.value)}
              aria-label="댓글 수정"
              rows={3}
              maxLength={COMMENT_MAX_LENGTH}
              className="w-full resize-none border border-border bg-white p-3 text-sm text-ink outline-none focus:border-primary"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={edit.cancelEdit}
                disabled={edit.isPending}
                className="border border-border bg-white px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-primary disabled:opacity-60"
              >
                취소
              </button>
              <button
                type="button"
                onClick={edit.handleSave}
                disabled={!edit.draft.trim() || edit.isPending}
                className="bg-primary px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                {edit.isPending ? "저장 중…" : "저장"}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-7 break-words whitespace-pre-line text-ink">{content}</p>
        )}

        {!edit.isEditing && (
          <div className="mt-2 flex items-center">
            <button
              type="button"
              aria-pressed={like.isLiked}
              aria-label={`좋아요 ${like.likeCount}`}
              onClick={() => void like.handleToggleLike()}
              disabled={like.isPending}
              className={`flex cursor-pointer items-center gap-1 text-xs transition-colors disabled:cursor-wait disabled:opacity-60 ${
                like.isLiked ? "font-semibold text-[#C0533F]" : "text-muted hover:text-ink"
              }`}
            >
              <LikeHeart size={15} liked={like.isLiked} burst={like.likeBurst} />
              <span className="tabular-nums">{like.likeCount}</span>
            </button>
          </div>
        )}

        <CommentError message={like.errorMessage} loginHref={like.needsLogin ? loginHref : null} />
        <CommentError message={edit.errorMessage} loginHref={edit.needsLogin ? loginHref : null} />
      </div>
    </div>
  );
}

/** 댓글 한 개와 그 답글들. 답글은 replies를 따라 깊이 2까지 들여 씁니다. */
export default function CommentItem({ comment, postUuid, loginHref }: CommentItemProps) {
  const depth = Math.min(comment.depth, 2);
  const itemClassName =
    depth === 0
      ? "border-b border-border py-7"
      : depth === 1
        ? "mb-6 last:mb-0"
        : "mt-5 ml-5 border-l border-border pl-5 sm:ml-7 sm:pl-6";

  return (
    <div className={itemClassName}>
      {comment.content === null ? (
        // 삭제·숨김 댓글: 답글이 남아 있을 때만 자리가 옵니다. 좋아요·수정·삭제는 하지 않습니다.
        <p className="text-sm leading-7 text-muted">
          {comment.hidden ? "숨겨진 댓글입니다." : "삭제된 댓글입니다."}
        </p>
      ) : (
        <CommentBody comment={comment} postUuid={postUuid} loginHref={loginHref} depth={depth} />
      )}

      {comment.replies.length > 0 && (
        <div
          className={
            depth === 0
              ? "mt-6 ml-5 border-l border-border pl-5 sm:ml-8 sm:pl-6"
              : depth === 1
                ? "mt-5"
                : ""
          }
        >
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.commentUuid}
              comment={reply}
              postUuid={postUuid}
              loginHref={loginHref}
            />
          ))}
        </div>
      )}
    </div>
  );
}
