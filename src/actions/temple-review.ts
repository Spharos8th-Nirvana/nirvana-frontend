"use server";

import { z } from "zod";
import { getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import type { BoardContentResult } from "@/features/temple/types/temple-detail";
import { parseContent } from "@/features/temple/utils/board-content";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";

/** 후기는 커뮤니티의 REVIEW 게시판 글입니다. */
const REVIEW_BOARD_CODE = "REVIEW";

/**
 * 본문 사진 중 next/image로 불러올 수 있는 media CDN 주소만 남깁니다.
 * (next.config.ts가 허용한 주소와 같은 기준: 서버 환경변수 MEDIA_CDN_BASE_URL로 시작하는 https 주소)
 */
function isMediaCdnImage(src: string): boolean {
  const base = process.env.MEDIA_CDN_BASE_URL;
  if (!base || !base.startsWith("https://")) return false;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return src.startsWith(prefix);
}

/**
 * 사찰 상세에서 고른 후기의 본문을 불러옵니다. (로그인 필요 없음, 공개 후기만)
 * 외부에서 직접 부를 수 있는 입구라서 입력을 다시 확인하고, 후기 게시판 글이 아니면 보여 주지 않습니다.
 * 본문은 서버에서 정리(sanitize)한 뒤 문단·사진으로 나눠 넘깁니다.
 */
export async function getTempleReviewContentAction(postUuid: unknown): Promise<BoardContentResult> {
  const parsed = z.uuid().safeParse(postUuid);
  if (!parsed.success) {
    return { ok: false, message: "후기를 찾을 수 없어요." };
  }

  try {
    const post = await getPost(parsed.data);
    if (!post.viewable) {
      return { ok: false, message: "삭제되었거나 볼 수 없는 후기예요." };
    }
    if (post.boardCode !== REVIEW_BOARD_CODE) {
      return { ok: false, message: "후기를 찾을 수 없어요." };
    }
    return { ok: true, blocks: parseContent(sanitizeContentHtml(post.content), isMediaCdnImage) };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return { ok: false, message: "후기를 찾을 수 없어요." };
    }
    // 서버 터미널에만 남깁니다. (서버 주소·후기 번호는 남기지 않음)
    console.error(
      "[temple] 후기 본문을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, message: getLoadErrorMessage(error) };
  }
}
