import { useState, useSyncExternalStore } from "react";
import { communityComments } from "@/features/community/data/community-comments";
import type { CommunityComment } from "@/features/community/types/comment";

// 저장된 초안은 브라우저에서만 읽고, 현재 입력은 React 상태로 관리합니다.
const subscribeToDraft = () => () => {};
const emptyDraft = () => "";

// 댓글 상태와 등록 기능을 관리하는 Custom Hook
export function useComments(postId: number) {
  // 현재 게시글에 해당하는 댓글 목록
  const [comments, setComments] = useState<CommunityComment[]>(() =>
    communityComments.filter((comment) => comment.postId === postId).sort((a, b) => a.id - b.id),
  );

  const draftKey = `nirvana:community-comment-draft:v1:${postId}`;
  const [editedDraft, setEditedDraft] = useState<string | null>(null);
  const savedDraft = useSyncExternalStore(
    subscribeToDraft,
    () => {
      try {
        return window.sessionStorage.getItem(draftKey) ?? "";
      } catch {
        return "";
      }
    },
    emptyDraft,
  );
  const newComment = editedDraft ?? savedDraft;

  function setNewComment(value: string) {
    setEditedDraft(value);
    try {
      if (value) {
        window.sessionStorage.setItem(draftKey, value);
      } else {
        window.sessionStorage.removeItem(draftKey);
      }
    } catch {
      // 저장소에 접근할 수 없어도 현재 입력칸에서는 계속 작성할 수 있습니다.
    }
  }

  // 다음 댓글 번호 (임시: 지금 보이는 댓글 중 가장 큰 번호 + 1)
  const nextId = () =>
    Math.max(
      0,
      ...communityComments.map((comment) => comment.id),
      ...comments.map((comment) => comment.id),
    ) + 1;

  // 새 댓글(또는 답글) 데이터 만들기
  const createComment = (content: string, parent: CommunityComment | null): CommunityComment => {
    const id = nextId();
    const now = new Date();
    const createdAt = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 19);

    return {
      id,
      uuid: `comment-uuid-${id}`,
      postId,
      authorType: "USER",
      authorUuid: "user-uuid-current",
      nickname: "나",
      content,
      hidden: false,
      deleted: false,
      createdAt,
      updatedAt: createdAt,
      // 답글은 부모보다 한 단계 안쪽 (화면 들여쓰기는 2단계까지)
      depth: parent ? Math.min(parent.depth + 1, 2) : 0,
      parentId: parent ? parent.id : null,
    };
  };

  const handleAddComment = (): number | null => {
    const content = newComment.trim();
    if (!content) return null;

    const comment = createComment(content, null);
    setComments((prevComments) => [...prevComments, comment]);
    setNewComment("");
    return comment.id;
  };

  // 답글 등록 후 생성된 답글 번호를 돌려줍니다.
  const handleAddReply = (parent: CommunityComment, content: string): number | null => {
    const trimmedContent = content.trim();
    if (!trimmedContent) return null;

    const reply = createComment(trimmedContent, parent);
    setComments((prevComments) => [...prevComments, reply]);
    return reply.id;
  };

  return {
    comments,
    newComment,
    setNewComment,
    handleAddComment,
    handleAddReply,
  };
}
