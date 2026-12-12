"use server";

import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { createReview } from "@/features/review/api/review-api";
import type { CreateReviewResult } from "@/features/review/types/review";
import { createReviewSchema } from "@/features/review/utils/validate-review";

/** 백엔드 오류 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getCreateErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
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
    await createReview(parsed.data);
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
