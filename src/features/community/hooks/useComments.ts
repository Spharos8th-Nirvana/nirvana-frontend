import { useState, useTransition } from "react";
import { createCommentAction } from "@/actions/community-post";

/**
 * 새 댓글 입력과 등록을 관리합니다.
 * 등록하면 Server Action이 글 상세를 다시 그려, 댓글 목록과 댓글 수는 서버 값으로 바뀝니다.
 */
export function useComments(postUuid: string) {
  const [newComment, setNewComment] = useState("");
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const handleAddComment = () => {
    if (isPending || !newComment.trim()) {
      return;
    }
    setErrorMessage(null);
    setNeedsLogin(false);

    startTransition(async () => {
      const result = await createCommentAction(postUuid, newComment);
      if (!result.ok) {
        setErrorMessage(result.message);
        setNeedsLogin(result.needsLogin === true);
        return;
      }
      setNewComment("");
    });
  };

  return {
    newComment,
    setNewComment,
    isPending,
    errorMessage,
    needsLogin,
    handleAddComment,
  };
}
