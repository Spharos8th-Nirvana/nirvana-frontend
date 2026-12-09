import Link from "next/link";
import { COMMENT_MAX_LENGTH } from "@/features/community/utils/validate-comment";

type CommentFormProps = {
  newComment: string;
  setNewComment: (value: string) => void;
  handleAddComment: () => void;
  /** 저장하는 중이면 버튼을 잠급니다. */
  isSubmitting: boolean;
  /** 저장에 실패했을 때 보일 문구 */
  errorMessage: string | null;
  /** 로그인이 필요할 때 로그인 화면 주소 */
  loginHref: string | null;
};

// 새 댓글 입력 및 등록을 담당하는 컴포넌트
export default function CommentForm({
  newComment,
  setNewComment,
  handleAddComment,
  isSubmitting,
  errorMessage,
  loginHref,
}: CommentFormProps) {
  return (
    <div className="mb-8">
      <textarea
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
        placeholder="댓글을 입력해 주세요."
        aria-label="댓글 입력"
        rows={3}
        maxLength={COMMENT_MAX_LENGTH}
        className="w-full resize-none border border-border bg-white p-4 text-sm text-ink outline-none placeholder:text-muted focus:border-primary"
      />

      {errorMessage && (
        <p role="alert" className="mt-2 text-sm text-error">
          {errorMessage}
          {loginHref && (
            <Link
              href={loginHref}
              className="ml-2 font-semibold text-primary underline underline-offset-2"
            >
              로그인하기
            </Link>
          )}
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={handleAddComment}
          disabled={!newComment.trim() || isSubmitting}
          className="bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSubmitting ? "등록 중…" : "등록"}
        </button>
      </div>
    </div>
  );
}
