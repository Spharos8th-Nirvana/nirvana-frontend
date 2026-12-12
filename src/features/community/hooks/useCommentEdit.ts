import { useState, useTransition } from "react";
import { deleteCommentAction, updateCommentAction } from "@/actions/community-post";

/**
 * 내 댓글 수정·삭제를 관리합니다.
 * 성공하면 Server Action이 글 상세를 다시 그려, 댓글 목록과 댓글 수는 서버 값으로 바뀝니다.
 */
export function useCommentEdit(postUuid: string, commentUuid: string, content: string) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const showError = (result: { message: string; needsLogin?: boolean }) => {
    setErrorMessage(result.message);
    setNeedsLogin(result.needsLogin === true);
  };

  const startEdit = () => {
    setDraft(content);
    setErrorMessage(null);
    setNeedsLogin(false);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setErrorMessage(null);
    setNeedsLogin(false);
  };

  const handleSave = () => {
    if (isPending || !draft.trim()) {
      return;
    }
    setErrorMessage(null);
    setNeedsLogin(false);

    startTransition(async () => {
      const result = await updateCommentAction(postUuid, commentUuid, draft);
      if (!result.ok) {
        showError(result);
        return;
      }
      setIsEditing(false);
    });
  };

  const handleDelete = () => {
    if (isPending || !window.confirm("댓글을 삭제할까요? 삭제한 댓글은 되돌릴 수 없어요.")) {
      return;
    }
    setErrorMessage(null);
    setNeedsLogin(false);

    startTransition(async () => {
      const result = await deleteCommentAction(postUuid, commentUuid);
      if (!result.ok) {
        showError(result);
      }
    });
  };

  return {
    isEditing,
    draft,
    setDraft,
    isPending,
    errorMessage,
    needsLogin,
    startEdit,
    cancelEdit,
    handleSave,
    handleDelete,
  };
}
