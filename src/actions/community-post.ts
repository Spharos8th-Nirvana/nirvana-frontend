"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiError } from "@/lib/api/server-api-client";
import { getOwnedCommunityPost, getOwnedPostMessage } from "@/dal/community-post";
import {
  COMMUNITY_BOARD_CODE,
  createComment,
  createPost,
  deleteComment,
  deletePost,
  setCommentLike,
  setPostLike,
  updateComment,
  updatePost,
} from "@/features/community/api/community-api";
import type {
  ChangeCommentResult,
  CreateCommentResult,
  CreateCommunityPostResult,
  DeleteCommunityPostResult,
  ToggleCommentLikeResult,
  TogglePostLikeResult,
  UpdateCommunityPostResult,
} from "@/features/community/types/community";
import {
  communityPostSchema,
  communityPostUpdateSchema,
} from "@/features/community/utils/validate-post";
import {
  commentLikeSchema,
  createCommentSchema,
  deleteCommentSchema,
  updateCommentSchema,
} from "@/features/community/utils/validate-comment";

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
 * 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙이고, 권한은 백엔드가 확인합니다(canWrite).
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

/** 수정·삭제 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getChangeErrorMessage(error: unknown, action: "수정" | "삭제"): string {
  if (error instanceof ApiError) {
    if (error.code === "MEDIA_NOT_ATTACHABLE") {
      return "글에 넣을 수 없는 사진이 있어요. 사진을 다시 올려 주세요.";
    }
    if (error.code === "MEDIA_SERVICE_UNAVAILABLE") {
      return "사진을 확인하지 못해 저장하지 않았어요. 잠시 뒤 다시 시도해 주세요.";
    }
    if (error.code === "POST_ALREADY_DELETED") return "이미 삭제된 글이에요.";
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 403) return `내가 쓴 글만 ${action}할 수 있어요.`;
    if (error.status === 404) return "게시글을 찾을 수 없어요.";
    if (error.status === 400) return "입력한 내용을 확인해 주세요.";
    return `글을 ${action}하지 못했어요. 잠시 뒤 다시 시도해 주세요.`;
  }
  return "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.";
}

function logChangeError(action: string, error: unknown) {
  // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
  console.error(
    `[community] 글을 ${action}하지 못했습니다.`,
    String(error),
    error instanceof ApiError ? { status: error.status, code: error.code } : "",
  );
}

/**
 * 커뮤니티 글 수정. 외부에서 직접 부를 수 있는 입구라서
 * ① 입력값 ② 로그인 ③ 내가 쓴 커뮤니티 글인지를 여기서 다시 확인한 뒤 백엔드에 보냅니다.
 * 백엔드도 작성자 본인인지 최종 확인합니다(ADMIN도 남의 글은 수정 불가).
 */
export async function updateCommunityPostAction(
  postUuid: string,
  input: unknown,
): Promise<UpdateCommunityPostResult> {
  const parsed = communityPostUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "입력한 내용을 확인해 주세요." };
  }

  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) return { ok: false, message: getOwnedPostMessage(owned.reason) };
    if (owned.post.boardCode !== COMMUNITY_BOARD_CODE) {
      return { ok: false, message: "커뮤니티 글만 여기서 수정할 수 있어요." };
    }

    // 대표 이미지는 빼고 보내면 비워지므로, 본문에 그 사진이 남아 있으면 그대로 둡니다.
    const thumbnailMediaUuid = owned.post.thumbnailMediaUuid;
    const post = await updatePost(postUuid, {
      ...parsed.data,
      thumbnailMediaUuid:
        thumbnailMediaUuid && parsed.data.content.includes(thumbnailMediaUuid)
          ? thumbnailMediaUuid
          : undefined,
    });
    revalidatePath("/community");
    revalidatePath(`/community/${postUuid}`);
    revalidatePath("/mypage/posts");
    return { ok: true, postUuid: post.postUuid, status: post.status };
  } catch (error) {
    logChangeError("수정", error);
    return { ok: false, message: getChangeErrorMessage(error, "수정") };
  }
}

/**
 * 커뮤니티 글 삭제. 로그인과 내가 쓴 글인지를 확인한 뒤 백엔드에 보냅니다.
 * 백엔드는 작성자 본인과 ADMIN만 허용하고, 삭제 표시만 합니다.
 */
export async function deleteCommunityPostAction(
  postUuid: string,
): Promise<DeleteCommunityPostResult> {
  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) return { ok: false, message: getOwnedPostMessage(owned.reason) };
    if (owned.post.boardCode !== COMMUNITY_BOARD_CODE) {
      return { ok: false, message: "커뮤니티 글만 여기서 삭제할 수 있어요." };
    }

    await deletePost(postUuid);
    revalidatePath("/community");
    revalidatePath(`/community/${postUuid}`);
    revalidatePath("/mypage/posts");
    return { ok: true };
  } catch (error) {
    logChangeError("삭제", error);
    return { ok: false, message: getChangeErrorMessage(error, "삭제") };
  }
}

/** 좋아요 요청 입력: 어느 글에, 켤지(true) 끌지(false) */
const postLikeInputSchema = z.object({
  postUuid: z.uuid(),
  like: z.boolean(),
});

/** 좋아요 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getLikeErrorMessage(error: unknown): { message: string; needsLogin?: boolean } {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return { message: "로그인한 뒤 좋아요를 누를 수 있어요.", needsLogin: true };
    }
    if (error.status === 403) return { message: "좋아요는 회원만 누를 수 있어요." };
    if (error.code === "POST_NOT_LIKEABLE")
      return { message: "지금은 좋아요를 누를 수 없는 글이에요." };
    if (error.code === "LIKE_NOT_ALLOWED") return { message: "좋아요를 쓰지 않는 게시판이에요." };
    if (error.status === 404) return { message: "게시글을 찾을 수 없어요." };
    return { message: "좋아요를 반영하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  return { message: "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
}

/**
 * 게시글 좋아요 켜기·끄기.
 * 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙이고, 로그인·USER 여부는 Gateway와 백엔드가 확인합니다.
 * 응답의 좋아요 수와 상태를 그대로 돌려줘 화면을 서버 값에 맞춥니다.
 */
export async function togglePostLikeAction(
  postUuid: unknown,
  like: unknown,
): Promise<TogglePostLikeResult> {
  const parsed = postLikeInputSchema.safeParse({ postUuid, like });
  if (!parsed.success) {
    return { ok: false, message: "게시글을 찾을 수 없어요." };
  }

  try {
    const result = await setPostLike(parsed.data.postUuid, parsed.data.like);
    return { ok: true, likeCount: result.likeCount, liked: result.liked };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[community] 좋아요를 반영하지 못했습니다.",
      String(error),
      error instanceof ApiError ? { status: error.status, code: error.code } : "",
    );
    return { ok: false, ...getLikeErrorMessage(error) };
  }
}

/** 댓글 쓰기 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getCommentErrorMessage(error: unknown): { message: string; needsLogin?: boolean } {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return { message: "로그인한 뒤 댓글을 쓸 수 있어요.", needsLogin: true };
    }
    if (error.status === 403) return { message: "댓글을 쓸 수 있는 권한이 없어요." };
    if (error.code === "POST_NOT_COMMENTABLE")
      return { message: "지금은 댓글을 쓸 수 없는 글이에요." };
    if (error.code === "COMMENT_NOT_ALLOWED") return { message: "댓글을 쓰지 않는 게시판이에요." };
    if (error.status === 404) return { message: "게시글을 찾을 수 없어요." };
    if (error.status === 400) return { message: "입력한 내용을 확인해 주세요." };
    return { message: "댓글을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  return { message: "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
}

/**
 * 댓글 쓰기. 입력값을 다시 검사하고, 로그인 토큰은 serverApiRequest가 쿠키에서 붙입니다.
 * 성공하면 글 상세를 다시 그려 서버의 댓글 목록·댓글 수를 그대로 보여 줍니다.
 */
export async function createCommentAction(
  postUuid: unknown,
  content: unknown,
): Promise<CreateCommentResult> {
  const parsed = createCommentSchema.safeParse({ postUuid, content });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "입력한 내용을 확인해 주세요.",
    };
  }

  try {
    await createComment(parsed.data.postUuid, { content: parsed.data.content });
    revalidatePath(`/community/${parsed.data.postUuid}`);
    return { ok: true };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소나 댓글 내용은 남기지 않음)
    console.error(
      "[community] 댓글을 저장하지 못했습니다.",
      String(error),
      error instanceof ApiError ? { status: error.status, code: error.code } : "",
    );
    return { ok: false, ...getCommentErrorMessage(error) };
  }
}

/** 서버 터미널에만 남깁니다. (서버 주소나 댓글 내용은 남기지 않음) */
function logCommentError(label: string, error: unknown) {
  console.error(
    `[community] ${label}`,
    error instanceof ApiError ? { status: error.status, code: error.code } : "",
  );
}

/** 댓글 좋아요·수정·삭제 실패 문구 중 동작마다 다른 부분 */
const commentChangeMessages = {
  좋아요: {
    login: "로그인한 뒤 좋아요를 누를 수 있어요.",
    failed: "좋아요를 반영하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  },
  수정: {
    login: "로그인한 뒤 댓글을 수정할 수 있어요.",
    failed: "댓글을 수정하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  },
  삭제: {
    login: "로그인한 뒤 댓글을 삭제할 수 있어요.",
    failed: "댓글을 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  },
} as const;

/** 댓글 좋아요·수정·삭제 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getCommentChangeErrorMessage(
  error: unknown,
  action: "좋아요" | "수정" | "삭제",
): { message: string; needsLogin?: boolean } {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return { message: commentChangeMessages[action].login, needsLogin: true };
    }
    if (error.status === 403) {
      return {
        message:
          action === "좋아요" ? "좋아요는 회원만 누를 수 있어요." : "내 댓글만 바꿀 수 있어요.",
      };
    }
    if (error.code === "COMMENT_NOT_LIKEABLE") {
      return { message: "삭제되거나 숨겨진 댓글에는 좋아요를 누를 수 없어요." };
    }
    if (error.code === "COMMENT_ALREADY_DELETED") return { message: "이미 삭제된 댓글이에요." };
    if (error.code === "LIKE_NOT_ALLOWED") return { message: "좋아요를 쓰지 않는 게시판이에요." };
    if (error.status === 404) return { message: "댓글을 찾을 수 없어요." };
    if (error.status === 400) return { message: "입력한 내용을 확인해 주세요." };
    return { message: commentChangeMessages[action].failed };
  }
  return { message: "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
}

/**
 * 댓글 좋아요 켜기·끄기. 로그인·회원 여부는 Gateway와 백엔드가 확인합니다.
 * 응답의 좋아요 수와 상태를 그대로 돌려줘 화면을 서버 값에 맞춥니다.
 */
export async function toggleCommentLikeAction(
  commentUuid: unknown,
  like: unknown,
): Promise<ToggleCommentLikeResult> {
  const parsed = commentLikeSchema.safeParse({ commentUuid, like });
  if (!parsed.success) {
    return { ok: false, message: "댓글을 찾을 수 없어요." };
  }

  try {
    const result = await setCommentLike(parsed.data.commentUuid, parsed.data.like);
    return { ok: true, likeCount: result.likeCount, liked: result.liked };
  } catch (error) {
    logCommentError("댓글 좋아요를 반영하지 못했습니다.", error);
    return { ok: false, ...getCommentChangeErrorMessage(error, "좋아요") };
  }
}

/** 댓글 수정. 내 댓글인지는 백엔드가 확인하고, 성공하면 글 상세를 다시 그립니다. */
export async function updateCommentAction(
  postUuid: unknown,
  commentUuid: unknown,
  content: unknown,
): Promise<ChangeCommentResult> {
  const parsed = updateCommentSchema.safeParse({ postUuid, commentUuid, content });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "입력한 내용을 확인해 주세요.",
    };
  }

  try {
    await updateComment(parsed.data.commentUuid, parsed.data.content);
    revalidatePath(`/community/${parsed.data.postUuid}`);
    return { ok: true };
  } catch (error) {
    logCommentError("댓글을 수정하지 못했습니다.", error);
    return { ok: false, ...getCommentChangeErrorMessage(error, "수정") };
  }
}

/** 댓글 삭제. 내 댓글인지는 백엔드가 확인하고, 성공하면 글 상세를 다시 그립니다. */
export async function deleteCommentAction(
  postUuid: unknown,
  commentUuid: unknown,
): Promise<ChangeCommentResult> {
  const parsed = deleteCommentSchema.safeParse({ postUuid, commentUuid });
  if (!parsed.success) {
    return { ok: false, message: "댓글을 찾을 수 없어요." };
  }

  try {
    await deleteComment(parsed.data.commentUuid);
    revalidatePath(`/community/${parsed.data.postUuid}`);
    return { ok: true };
  } catch (error) {
    logCommentError("댓글을 삭제하지 못했습니다.", error);
    return { ok: false, ...getCommentChangeErrorMessage(error, "삭제") };
  }
}
