import { useState } from "react";
import { togglePostLikeAction } from "@/actions/community-post";

/**
 * 게시글 좋아요 상태와 개수를 관리합니다.
 * 누르면 서버에 저장하고, 응답의 좋아요 수·상태로 화면을 맞춥니다. 요청 중에는 다시 누를 수 없습니다.
 */
export function usePostLike(postUuid: string, initialLikeCount: number, initialLiked: boolean) {
  // 현재 사용자가 좋아요를 눌렀는지 여부
  const [isLiked, setIsLiked] = useState(initialLiked);
  // 게시글 좋아요 개수
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  // 좋아요를 켤 때마다 1씩 늘려 하트 효과를 다시 보여 줍니다. (누르는 즉시, 서버 응답 전)
  const [likeBurst, setLikeBurst] = useState(0);

  // 좋아요 버튼 클릭: 지금 꺼져 있으면 켜기, 켜져 있으면 끄기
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

    const result = await togglePostLikeAction(postUuid, !isLiked);
    setIsPending(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      setNeedsLogin(result.needsLogin === true);
      return;
    }
    setIsLiked(result.liked);
    setLikeCount(result.likeCount);
  };

  return {
    isLiked,
    likeCount,
    isPending,
    errorMessage,
    needsLogin,
    likeBurst,
    handleToggleLike,
  };
}
