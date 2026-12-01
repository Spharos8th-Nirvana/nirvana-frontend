import type { CommunityComment } from "@/features/community/types/community";
import { formatDateTime } from "@/shared/utils/format-date";
import CommentAvatar from "@/features/community/components/atoms/CommentAvatar";

type CommentItemProps = {
  comment: CommunityComment;
};

/** 댓글 한 개와 그 답글들. 답글은 replies를 따라 깊이 2까지 들여 씁니다. */
export default function CommentItem({ comment }: CommentItemProps) {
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
        // 삭제·숨김 댓글: 답글이 남아 있을 때만 자리가 옵니다.
        <p className="text-sm leading-7 text-muted">
          {comment.hidden ? "숨겨진 댓글입니다." : "삭제된 댓글입니다."}
        </p>
      ) : (
        <div className="flex items-start gap-3">
          <CommentAvatar nickname={comment.authorName} depth={depth} />

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-sm font-semibold text-ink">{comment.authorName}</span>
              <span className="text-xs text-muted">{formatDateTime(comment.createdAt)}</span>
            </div>
            <p className="text-sm leading-7 break-words whitespace-pre-line text-ink">
              {comment.content}
            </p>
          </div>
        </div>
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
            <CommentItem key={reply.commentUuid} comment={reply} />
          ))}
        </div>
      )}
    </div>
  );
}
