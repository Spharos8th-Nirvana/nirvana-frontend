"use server";

import { getTempleReviewContentAction } from "@/actions/temple-review";
import type { ReviewPreviewResult } from "@/features/program/utils/program-reviews";

/** 미리보기로 넘길 최대 글자 수 (화면에서는 세 줄까지만 보이고 말줄임표) */
const PREVIEW_MAX_LENGTH = 160;

/**
 * 프로그램 상세 후기 카드의 본문 미리보기. (로그인 필요 없음, 공개 후기만)
 * 사찰 상세와 같은 검사(uuid 확인, 후기 게시판 글인지, 본문 정리)를 거친 뒤 글자만 앞부분 잘라 넘깁니다.
 */
export async function getReviewPreviewAction(postUuid: unknown): Promise<ReviewPreviewResult> {
  const result = await getTempleReviewContentAction(postUuid);
  if (!result.ok) return { ok: false };
  const text = result.blocks
    .flatMap((block) => (block.kind === "text" ? [block.text] : []))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return { ok: true, text: text.slice(0, PREVIEW_MAX_LENGTH) };
}
