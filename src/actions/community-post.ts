"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/server-api-client";
import { COMMUNITY_BOARD_CODE, createPost } from "@/features/community/api/community-api";
import type { CreateCommunityPostResult } from "@/features/community/types/community";
import { communityPostSchema } from "@/features/community/utils/validate-post";

/** 백엔드 오류 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getCreateErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "MEDIA_NOT_ATTACHABLE") {
      return "글에 넣을 수 없는 사진이 있어요. 사진을 다시 올려 주세요.";
    }
    if (error.code === "MEDIA_SERVICE_UNAVAILABLE") {
      return "사진을 확인하지 못해 저장하지 않았어요. 잠시 뒤 다시 시도해 주세요.";
    }
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 403) return "글을 쓸 수 있는 권한이 없어요.";
    if (error.status === 400) return "입력한 내용을 확인해 주세요.";
    if (error.status === 404) return "게시판을 찾을 수 없어요.";
    return "글을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
  }
  return "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.";
}

/**
 * 커뮤니티 글쓰기 (임시저장 또는 바로 공개).
 * 외부에서 직접 부를 수 있는 입구라서 입력값을 여기서 다시 검사합니다.
 *
 * 로그인 확인: 로그인(토큰 전달 방식)이 아직 정해지지 않아, 지금은 로그인 정보 없이 요청하고
 * 백엔드가 401로 막습니다. 로그인 연결 Issue에서 이 함수에 로그인 확인을 넣고 토큰을 붙입니다.
 */
export async function createCommunityPostAction(
  input: unknown,
): Promise<CreateCommunityPostResult> {
  const parsed = communityPostSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "입력한 내용을 확인해 주세요." };
  }

  try {
    const post = await createPost(COMMUNITY_BOARD_CODE, parsed.data);
    revalidatePath("/community");
    return { ok: true, postUuid: post.postUuid, status: post.status };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[community] 글을 저장하지 못했습니다.",
      String(error),
      error instanceof ApiError ? { status: error.status, code: error.code } : "",
    );
    return { ok: false, message: getCreateErrorMessage(error) };
  }
}
