import { useState } from "react";
import { toggleCommentLikeAction } from "@/actions/community-post";

/**
 * 댓글 하나의 좋아요 상태와 개수를 관리합니다.
 * 누르면 서버에 저장하고, 응답의 좋아요 수·상태로 화면을 맞춥니다. 요청 중에는 다시 누를 수 없습니다.
 */
export function useCommentLike(
  commentUuid: string,
  initialLikeCount: number,
  initialLiked: boolean,
) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  // 좋아요를 켤 때마다 1씩 늘려 하트 효과를 다시 보여 줍니다. (누르는 즉시, 서버 응답 전)
  const [likeBurst, setLikeBurst] = useState(0);

  const handleToggleLike = async () => {
    if (isPending) {
      return;
    }
    setIsPending(true);
    setErrorMessage(null);
    setNeedsLogin(false);
    if (!isLiked) {
      setLikeBurst((count) => count + 1);
    }

    const result = await toggleCommentLikeAction(commentUuid, !isLiked);
    setIsPending(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      setNeedsLogin(result.needsLogin === true);
      return;
    }
    setIsLiked(result.liked);
    setLikeCount(result.likeCount);
  };

  return { isLiked, likeCount, isPending, errorMessage, needsLogin, likeBurst, handleToggleLike };
}
