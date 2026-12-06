import { useEffect, useState } from "react";
import type { CommunityComment } from "@/features/community/types/comment";
import CommentForm from "@/features/community/components/molecules/CommentForm";
import CommentItem from "@/features/community/components/molecules/CommentItem";
import { useAuth } from "@/shared/hooks/useAuth";
import { COMMENT_CONTENT_PREFIX, COMMENT_INPUT_ID } from "@/features/community/utils/comment-anchor";

type CommentSectionProps = {
  comments: CommunityComment[];
  newComment: string;
  setNewComment: (value: string) => void;
  onGoToCommentInput: () => void;
  handleAddComment: () => number | null;
  handleAddReply: (parent: CommunityComment, content: string) => number | null;
};

export default function CommentSection({
  comments,
  newComment,
  setNewComment,
  onGoToCommentInput,
  handleAddComment,
  handleAddReply,
}: CommentSectionProps) {
  const [submission, setSubmission] = useState<{ id: number; message: string } | null>(null);
  const rootComments = comments.filter((comment) => comment.depth === 0);
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (isLoggedIn && window.location.hash === `#${COMMENT_INPUT_ID}`) {
      document.getElementById(COMMENT_INPUT_ID)?.focus({ preventScroll: true });
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (submission) {
      document.getElementById(`${COMMENT_CONTENT_PREFIX}${submission.id}`)?.focus();
    }
  }, [submission]);

  function submitReply(parent: CommunityComment, content: string) {
    const replyId = handleAddReply(parent, content);
    if (replyId !== null) {
      setSubmission({ id: replyId, message: "답글이 등록됐어요." });
    }
    return replyId;
  }

  return (
    <section aria-labelledby="comment-title" className="border-t border-border/60 pt-8">
      <h2
        id="comment-title"
        className="mb-4 flex items-center gap-1.5 text-lg font-semibold text-ink"
      >
        댓글 <span className="text-primary">{comments.length}</span>
      </h2>

      <CommentForm
        inputId={COMMENT_INPUT_ID}
        newComment={newComment}
        setNewComment={setNewComment}
        handleAddComment={() => {
          const commentId = handleAddComment();
          if (commentId !== null) {
            setSubmission({ id: commentId, message: "댓글이 등록됐어요." });
          }
        }}
        locked={!isLoggedIn}
      />

      <p role="status" aria-atomic="true" className="sr-only">
        {submission && <span key={submission.id}>{submission.message}</span>}
      </p>

      {rootComments.length > 0 ? (
        <>
          <div className="border-t border-border/60">
            {rootComments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                comments={comments}
                onReply={submitReply}
              />
            ))}
          </div>
          <div className="flex justify-end border-t border-border/60 pt-3">
            <button
              type="button"
              onClick={onGoToCommentInput}
              className="rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-sage-05 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              댓글 입력칸으로 <span aria-hidden="true">↑</span>
            </button>
          </div>
        </>
      ) : (
        <p className="rounded-2xl bg-subtle py-8 text-center text-sm text-muted">
          아직 댓글이 없어요. 첫 댓글을 남겨 보세요.
        </p>
      )}
    </section>
  );
}
