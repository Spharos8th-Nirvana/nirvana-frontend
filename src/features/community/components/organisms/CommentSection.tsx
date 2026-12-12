import type { CommunityComment } from "@/features/community/types/community";
import CommentForm from "@/features/community/components/molecules/CommentForm";
import CommentItem from "@/features/community/components/molecules/CommentItem";

type CommentSectionProps = {
  /** 댓글이 달린 글 */
  postUuid: string;
  /** 원댓글 목록 (답글은 각 댓글의 replies 안에) */
  comments: CommunityComment[];
  /** 답글까지 더한 댓글 수 */
  commentCount: number;
  /** 댓글을 불러오지 못했을 때 보일 문구 */
  errorMessage: string | null;
  newComment: string;
  setNewComment: (value: string) => void;
  handleAddComment: () => void;
  /** 댓글을 저장하는 중인지 */
  isSubmitting: boolean;
  /** 댓글 저장에 실패했을 때 보일 문구 */
  submitErrorMessage: string | null;
  /** 로그인이 필요할 때 로그인 화면 주소 */
  loginHref: string | null;
  /** 댓글 좋아요·수정·삭제에서 로그인이 필요할 때 보낼 로그인 화면 주소 */
  commentLoginHref: string;
};

export default function CommentSection({
  postUuid,
  comments,
  commentCount,
  errorMessage,
  newComment,
  setNewComment,
  handleAddComment,
  isSubmitting,
  submitErrorMessage,
  loginHref,
  commentLoginHref,
}: CommentSectionProps) {
  return (
    <section className="mt-14">
      <div className="mb-8 flex items-center gap-2">
        <h2 className="text-lg font-section-title font-normal text-ink">댓글</h2>
        <span className="text-sm text-muted">{commentCount}</span>
      </div>

      <CommentForm
        newComment={newComment}
        setNewComment={setNewComment}
        handleAddComment={handleAddComment}
        isSubmitting={isSubmitting}
        errorMessage={submitErrorMessage}
        loginHref={loginHref}
      />

      <div className="border-t border-border">
        {errorMessage && (
          <p className="border-b border-border py-10 text-center text-sm text-muted">
            {errorMessage}
          </p>
        )}
        {comments.map((comment) => (
          <CommentItem
            key={comment.commentUuid}
            comment={comment}
            postUuid={postUuid}
            loginHref={commentLoginHref}
          />
        ))}
      </div>
    </section>
  );
}
