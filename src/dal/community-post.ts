import "server-only";

import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { getPost } from "@/features/community/api/community-api";
import type { CommunityPostDetail } from "@/features/community/types/community";
import { postUuidSchema } from "@/features/community/utils/validate-post";

/** 수정·삭제할 수 있는 글을 찾은 결과 */
export type OwnedPostResult =
  | { ok: true; post: CommunityPostDetail }
  | { ok: false; reason: "unauthenticated" | "not-found" | "forbidden" };

/**
 * 로그인한 사람이 쓴 글인지 서버에서 확인합니다.
 * 화면에서 버튼을 숨기는 것과 별개로 수정 화면·Server Action마다 부릅니다.
 * 소유 여부는 백엔드 상세 응답의 mine(요청자 기준)으로 보고, 최종 권한은 백엔드가 수정·삭제 때 다시 확인합니다.
 * 백엔드 오류(5xx·연결 실패)는 그대로 던집니다.
 */
export async function getOwnedCommunityPost(postUuid: string): Promise<OwnedPostResult> {
  if (!postUuidSchema.safeParse(postUuid).success) {
    return { ok: false, reason: "not-found" };
  }
  if (!(await getAccessToken())) {
    return { ok: false, reason: "unauthenticated" };
  }

  try {
    const post = await getPost(postUuid);
    if (!post.viewable) return { ok: false, reason: "not-found" };
    if (!post.mine) return { ok: false, reason: "forbidden" };
    return { ok: true, post };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 400 || error.status === 404) return { ok: false, reason: "not-found" };
      if (error.status === 401) return { ok: false, reason: "unauthenticated" };
      if (error.status === 403) return { ok: false, reason: "forbidden" };
    }
    throw error;
  }
}

/** 확인 실패 이유 → 화면 문구 */
export function getOwnedPostMessage(reason: "unauthenticated" | "not-found" | "forbidden"): string {
  if (reason === "unauthenticated") return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
  if (reason === "not-found") return "게시글을 찾을 수 없어요.";
  return "내가 쓴 글만 수정하거나 삭제할 수 있어요.";
}
