"use server";

import { getOwnedCommunityPost, getOwnedPostMessage } from "@/dal/community-post";
import { COMMUNITY_BOARD_CODE } from "@/features/community/api/community-api";
import type { MyPostContentResult } from "@/features/community/types/my-post";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";

/**
 * 내가 쓴 글의 본문을 불러옵니다. (마이페이지 게시글 미리보기 패널이 열릴 때)
 * 목록 API(GET /api/v1/posts/me)에 본문이 없어서 게시글 상세로 따로 불러옵니다.
 * 외부에서 직접 부를 수 있는 입구라서 로그인과 내 글인지를 여기서 다시 확인합니다.
 * 임시저장·숨김 글도 작성자 본인은 볼 수 있습니다. (백엔드 규칙)
 */
export async function getMyPostContentAction(postUuid: unknown): Promise<MyPostContentResult> {
  if (typeof postUuid !== "string") {
    return { ok: false, message: "게시글을 찾을 수 없어요." };
  }

  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) return { ok: false, message: getOwnedPostMessage(owned.reason) };
    if (owned.post.boardCode !== COMMUNITY_BOARD_CODE) {
      return { ok: false, message: "게시글을 찾을 수 없어요." };
    }
    // 본문 HTML은 서버에서 정리(sanitize)한 뒤 화면에 넘깁니다. (커뮤니티 상세와 같은 규칙)
    return { ok: true, content: sanitizeContentHtml(owned.post.content) };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (글 번호·서버 주소는 남기지 않음)
    console.error(
      "[community] 내가 쓴 글 본문을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, message: "글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
