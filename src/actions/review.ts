"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { getOwnedCommunityPost, type OwnedPostResult } from "@/dal/community-post";
import { createReview, deleteReview, updateReview } from "@/features/review/api/review-api";
import type { CreateReviewResult, ReviewChangeResult } from "@/features/review/types/review";
import { getFirstContentMediaUuid } from "@/features/media/utils/content-media";
import { REVIEW_BOARD_CODE } from "@/features/review/utils/review-links";
import { createReviewSchema, reviewFormSchema } from "@/features/review/utils/validate-review";

/** 본문 사진 관련 오류 → 화면 문구 (등록·수정 공통). 해당 없으면 null */
function getImageErrorMessage(error: ApiError): string | null {
  switch (error.code) {
    case "IMAGE_NOT_ALLOWED":
      return "지금은 후기에 사진을 넣을 수 없어요. 사진을 빼고 다시 시도해 주세요.";
    case "POST_IMAGE_LIMIT_EXCEEDED":
      return "사진은 50장까지 넣을 수 있어요.";
    case "MEDIA_NOT_ATTACHABLE":
    case "INVALID_THUMBNAIL":
      return "넣을 수 없는 사진이 있어요. 사진을 다시 올려 주세요.";
    case "MEDIA_SERVICE_UNAVAILABLE":
      return "사진을 확인하지 못해 저장하지 않았어요. 잠시 뒤 다시 시도해 주세요.";
    case "POST_IMAGES_CHANGED":
      return "다른 수정과 겹쳐 저장하지 않았어요. 화면을 새로 고친 뒤 다시 수정해 주세요.";
  }
  return null;
}

/** 백엔드 오류 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getCreateErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const imageMessage = getImageErrorMessage(error);
    if (imageMessage) return imageMessage;
    if (error.code === "REVIEW_ALREADY_WRITTEN") return "이미 후기를 쓴 예약이에요.";
    if (error.code === "REVIEW_NOT_ELIGIBLE") {
      return "이 예약은 후기를 쓸 수 없어요. 체험을 마친 예약인지 확인해 주세요.";
    }
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 400) return "입력한 내용을 확인해 주세요.";
  }
  return "후기를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

/**
 * 후기 등록. 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다.
 * 내 예약인지, 체험을 마쳤는지, 이미 썼는지는 백엔드가 확인합니다.
 */
export async function createReviewAction(input: unknown): Promise<CreateReviewResult> {
  const parsed = createReviewSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "입력한 내용을 확인해 주세요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요." };
  }

  try {
    // 대표 사진은 본문 첫 번째 사진 (없으면 보내지 않음)
    await createReview({
      ...parsed.data,
      thumbnailMediaUuid: getFirstContentMediaUuid(parsed.data.content),
    });
    // revalidatePath를 부르지 않습니다. 부르면 지금 화면(후기 작성)이 다시 그려지면서
    // "이미 쓴 예약" 안내로 바뀌어 등록 완료 화면이 사라집니다. 후기 관리는 열 때마다 서버에서 새로 불러옵니다.
    return { ok: true };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (예약 번호·서버 주소는 남기지 않음)
    console.error(
      "[review] 후기를 등록하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, message: getCreateErrorMessage(error) };
  }
}

/** 내 후기가 아닐 때의 화면 문구 */
function getNotOwnedMessage(
  reason: Exclude<OwnedPostResult, { ok: true }>["reason"],
  action: "수정" | "삭제",
): string {
  if (reason === "unauthenticated") return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
  if (reason === "forbidden") return `내가 쓴 후기만 ${action}할 수 있어요.`;
  return "후기를 찾을 수 없어요.";
}

/** 수정·삭제 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getChangeErrorMessage(error: unknown, action: "수정" | "삭제"): string {
  if (error instanceof ApiError) {
    const imageMessage = getImageErrorMessage(error);
    if (imageMessage) return imageMessage;
    if (error.code === "POST_ALREADY_DELETED") return "이미 삭제된 후기예요.";
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 403) return `내가 쓴 후기만 ${action}할 수 있어요.`;
    if (error.status === 404) return "후기를 찾을 수 없어요.";
    if (error.status === 400) return "입력한 내용을 확인해 주세요.";
  }
  return `후기를 ${action}하지 못했어요. 잠시 후 다시 시도해 주세요.`;
}

function logChangeError(action: "수정" | "삭제", error: unknown) {
  // 서버 터미널에만 남깁니다. (후기 번호·서버 주소는 남기지 않음)
  console.error(
    `[review] 후기를 ${action}하지 못했습니다.`,
    error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
  );
}

/**
 * 후기 수정. 외부에서 직접 부를 수 있는 입구라서
 * ① 입력값 ② 로그인 ③ 내가 쓴 후기 글인지를 여기서 다시 확인한 뒤 백엔드에 보냅니다.
 * 백엔드도 작성자 본인인지 최종 확인합니다.
 */
export async function updateReviewAction(
  postUuid: unknown,
  input: unknown,
): Promise<ReviewChangeResult> {
  const parsed = reviewFormSchema.safeParse(input);
  if (typeof postUuid !== "string" || !parsed.success) {
    return { ok: false, message: "입력한 내용을 확인해 주세요." };
  }

  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) return { ok: false, message: getNotOwnedMessage(owned.reason, "수정") };
    if (owned.post.boardCode !== REVIEW_BOARD_CODE) {
      return { ok: false, message: "후기만 여기서 수정할 수 있어요." };
    }

    // 대표 사진은 본문 첫 번째 사진으로 맞춥니다. 사진을 모두 빼면 대표 사진도 비워집니다.
    await updateReview(postUuid, {
      ...parsed.data,
      thumbnailMediaUuid: getFirstContentMediaUuid(parsed.data.content),
    });
    // 등록과 같은 이유로 revalidatePath를 부르지 않습니다. (완료 화면 유지, 후기 관리는 열 때마다 새로 불러옴)
    return { ok: true };
  } catch (error) {
    logChangeError("수정", error);
    return { ok: false, message: getChangeErrorMessage(error, "수정") };
  }
}

/**
 * 후기 삭제. 로그인과 내가 쓴 후기 글인지 확인한 뒤 백엔드에 보냅니다.
 * 삭제한 후기의 예약으로는 다시 후기를 쓸 수 없습니다. (백엔드 규칙)
 */
export async function deleteReviewAction(postUuid: unknown): Promise<ReviewChangeResult> {
  if (typeof postUuid !== "string") {
    return { ok: false, message: "후기를 찾을 수 없어요." };
  }

  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) return { ok: false, message: getNotOwnedMessage(owned.reason, "삭제") };
    if (owned.post.boardCode !== REVIEW_BOARD_CODE) {
      return { ok: false, message: "후기만 여기서 삭제할 수 있어요." };
    }

    await deleteReview(postUuid);
    // 후기 관리 화면에서 지우므로, 그 화면을 다시 그려 목록에서 빠지게 합니다.
    revalidatePath("/mypage/reviews");
    return { ok: true };
  } catch (error) {
    logChangeError("삭제", error);
    return { ok: false, message: getChangeErrorMessage(error, "삭제") };
  }
}
