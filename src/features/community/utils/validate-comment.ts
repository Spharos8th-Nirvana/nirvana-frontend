import { z } from "zod";

/** 댓글 최대 길이 (API 규칙, 2000자) */
export const COMMENT_MAX_LENGTH = 2000;

/**
 * 댓글 쓰기 입력 규칙. 화면을 돕기 위한 검사이고, 최종 검증은 Backend가 합니다.
 * 댓글은 HTML이 아닌 일반 텍스트입니다.
 */
const commentContent = z
  .string()
  .trim()
  .min(1, "댓글 내용을 입력해 주세요.")
  .max(COMMENT_MAX_LENGTH, `댓글은 ${COMMENT_MAX_LENGTH}자까지 입력할 수 있어요.`);

export const createCommentSchema = z.object({
  postUuid: z.uuid(),
  content: commentContent,
});

/** 댓글 수정: 어느 글의 어느 댓글을 어떤 내용으로 (글 주소는 화면을 다시 그릴 때 씀) */
export const updateCommentSchema = z.object({
  postUuid: z.uuid(),
  commentUuid: z.uuid(),
  content: commentContent,
});

/** 댓글 삭제: 어느 글의 어느 댓글을 */
export const deleteCommentSchema = z.object({
  postUuid: z.uuid(),
  commentUuid: z.uuid(),
});

/** 댓글 좋아요: 어느 댓글에, 켤지(true) 끌지(false) */
export const commentLikeSchema = z.object({
  commentUuid: z.uuid(),
  like: z.boolean(),
});
