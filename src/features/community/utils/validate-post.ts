import { z } from "zod";
import { getPlainText } from "@/shared/utils/html-text";
import { countCharacters } from "@/shared/utils/validate-user";

/** 제목 최대 길이 (API 규칙, DB posts.title VARCHAR(200)) */
export const POST_TITLE_MAX_LENGTH = 200;

/**
 * 글쓰기 입력 규칙. 화면 검사와 Server Action 검사에 함께 씁니다.
 * 사용자를 돕기 위한 검사이고, HTML 정제와 최종 검증은 Backend가 합니다.
 */
export const communityPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "제목을 입력해 주세요.")
    .refine(
      (title) => countCharacters(title) <= POST_TITLE_MAX_LENGTH,
      `제목은 ${POST_TITLE_MAX_LENGTH}자까지 입력할 수 있어요.`,
    ),
  // 글자가 없어도 사진이 있으면 내용이 있는 것으로 봅니다.
  content: z
    .string()
    .refine(
      (content) => getPlainText(content) !== "" || /<img\s/i.test(content),
      "내용을 입력해 주세요.",
    ),
  /** 카테고리 UUID. 카테고리를 쓰는 게시판에서만 보냅니다. */
  categoryUuid: z.guid("카테고리를 다시 골라 주세요.").optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

/** 글 수정 입력 규칙 (상태는 바꾸지 않음) */
export const communityPostUpdateSchema = communityPostSchema.omit({ status: true });

/** 주소·요청으로 들어온 글 번호 모양 */
export const postUuidSchema = z.guid();

export type CommunityPostFormValues = {
  categoryUuid: string;
  title: string;
  content: string;
};

export type CommunityPostFormErrors = Partial<Record<keyof CommunityPostFormValues, string>>;

/** 화면 검사. categoryRequired는 카테고리를 쓰는 게시판인지입니다. */
export function validateCommunityPost(
  values: CommunityPostFormValues,
  categoryRequired: boolean,
): CommunityPostFormErrors {
  const errors: CommunityPostFormErrors = {};

  if (categoryRequired && !values.categoryUuid) {
    errors.categoryUuid = "카테고리를 골라 주세요.";
  }

  const result = communityPostSchema.safeParse({
    title: values.title,
    content: values.content,
    categoryUuid: values.categoryUuid || undefined,
    status: "PUBLISHED",
  });

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof CommunityPostFormValues;
      errors[field] ??= issue.message;
    }
  }

  return errors;
}
