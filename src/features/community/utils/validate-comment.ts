import { z } from "zod";

/** 댓글 최대 길이 (API 규칙, 2000자) */
export const COMMENT_MAX_LENGTH = 2000;

/**
 * 댓글 쓰기 입력 규칙. 화면을 돕기 위한 검사이고, 최종 검증은 Backend가 합니다.
 * 댓글은 HTML이 아닌 일반 텍스트입니다.
 */
export const createCommentSchema = z.object({
  postUuid: z.uuid(),
  content: z
    .string()
    .trim()
    .min(1, "댓글 내용을 입력해 주세요.")
    .max(COMMENT_MAX_LENGTH, `댓글은 ${COMMENT_MAX_LENGTH}자까지 입력할 수 있어요.`),
});
