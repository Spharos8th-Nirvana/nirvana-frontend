"use server";

import { z } from "zod";
import { addFavorite, removeFavorite } from "@/features/favorite/api/favorite-api";
import type { SetFavoriteResult } from "@/features/favorite/types/favorite";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";

/** 즐겨찾기 요청 입력: 어떤 대상을, 켤지(true) 끌지(false) */
const favoriteInputSchema = z.object({
  targetType: z.enum(["TEMPLE", "PROGRAM"]),
  targetUuid: z.uuid(),
  favorited: z.boolean(),
});

const LOGIN_MESSAGE = "로그인한 뒤 찜할 수 있어요.";

/** 즐겨찾기 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
function getFavoriteErrorMessage(error: unknown): { message: string; needsLogin?: boolean } {
  if (error instanceof ApiError) {
    if (error.status === 401) return { message: LOGIN_MESSAGE, needsLogin: true };
    if (error.status === 403) return { message: "찜은 일반 회원만 할 수 있어요." };
    if (error.status === 400) return { message: "찜할 수 없는 항목이에요." };
    return { message: "찜을 반영하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  return { message: "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
}

/**
 * 사찰·프로그램 즐겨찾기 켜기·끄기.
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인하고,
 * 일반 회원(USER)인지는 백엔드가 최종 확인합니다. 켜기·끄기 모두 여러 번 보내도 결과가 같습니다.
 */
export async function setFavoriteAction(
  targetType: unknown,
  targetUuid: unknown,
  favorited: unknown,
): Promise<SetFavoriteResult> {
  const parsed = favoriteInputSchema.safeParse({ targetType, targetUuid, favorited });
  if (!parsed.success) {
    return { ok: false, message: "찜할 수 없는 항목이에요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: LOGIN_MESSAGE, needsLogin: true };
  }

  const input = parsed.data;
  try {
    if (input.favorited) {
      await addFavorite(input.targetType, input.targetUuid);
    } else {
      await removeFavorite(input.targetType, input.targetUuid);
    }
    return { ok: true, favorited: input.favorited };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소·uuid는 남기지 않음)
    console.error(
      "[favorite] 즐겨찾기를 반영하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, ...getFavoriteErrorMessage(error) };
  }
}
