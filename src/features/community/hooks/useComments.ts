import { useState } from "react";
import type { CommunityComment } from "@/features/community/types/community";

/**
 * 댓글 목록과 새 댓글 입력을 관리합니다.
 * 목록은 서버에서 API로 받아 넘겨 줍니다. 댓글 등록은 아직 임시 동작이라 화면에만 더합니다.
 * (로그인 연결 후 댓글 작성 API와 연결)
 */
export function useComments(initialComments: CommunityComment[]) {
  const [comments, setComments] = useState(initialComments);
  // 화면에 임시로 더한 댓글 수 (댓글 수 표시에 더함)
  const [addedCount, setAddedCount] = useState(0);
  const [newComment, setNewComment] = useState("");

  const handleAddComment = () => {
    const content = newComment.trim();
    if (!content) {
      return;
    }

    // 기록 시각은 UTC로 만듭니다. (팀 규칙 6.16)
    const now = new Date().toISOString();
    const newCommentData: CommunityComment = {
      commentUuid: crypto.randomUUID(),
      content,
      authorName: "나",
      authorType: "USER",
      createdAt: now,
      updatedAt: now,
      depth: 0,
      deleted: false,
      hidden: false,
      mine: true,
      replies: [],
    };

    setComments((prevComments) => [...prevComments, newCommentData]);
    setAddedCount((prevCount) => prevCount + 1);
    setNewComment("");
  };

  return {
    comments,
    addedCount,
    newComment,
    setNewComment,
    handleAddComment,
  };
}
