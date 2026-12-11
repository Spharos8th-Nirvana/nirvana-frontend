import { z } from "zod";
import type { ReviewFormErrors, ReviewFormValues } from "@/features/review/types/review";
import { getPlainText } from "@/shared/utils/html-text";

/** DB posts.title VARCHAR(200) */
export const REVIEW_TITLE_MAX_LENGTH = 200;

/** 글자 수 (한글·이모지도 한 글자로 셉니다) */
export function countCharacters(value: string): number {
  return Array.from(value).length;
}

/** 화면 검사 (사용자를 돕기 위한 것이고 최종 검증은 Backend가 합니다) */
export function validateReview(values: ReviewFormValues): ReviewFormErrors {
  const errors: ReviewFormErrors = {};
  const title = values.title.trim();

  if (!title) {
    errors.title = "제목을 입력해 주세요.";
  } else if (countCharacters(title) > REVIEW_TITLE_MAX_LENGTH) {
    errors.title = `제목은 ${REVIEW_TITLE_MAX_LENGTH}자까지 입력할 수 있어요.`;
  }

  if (!getPlainText(values.content)) {
    errors.content = "내용을 입력해 주세요.";
  }

  return errors;
}

/**
 * 후기 등록·수정 Server Action 입력 규칙. 화면 검사(validateReview)와 같은 규칙을 서버에서 다시 확인합니다.
 * 쓸 수 있는 예약인지, 내 후기인지, HTML 정제는 Backend가 합니다.
 */
export const reviewFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .refine((title) => countCharacters(title) <= REVIEW_TITLE_MAX_LENGTH),
  content: z.string().refine((content) => getPlainText(content) !== ""),
});

export const createReviewSchema = reviewFormSchema.extend({
  bookingUuid: z.guid(),
});
