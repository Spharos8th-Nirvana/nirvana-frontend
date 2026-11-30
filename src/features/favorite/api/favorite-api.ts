import { myFavorites } from "@/features/favorite/data/my-favorites";
import type {
  FavoriteCard,
  FavoriteTargetType,
  RemoveFavoriteResult,
} from "@/features/favorite/types/favorite";

/**
 * 즐겨찾기 API (임시 동작). 경로와 응답은 [백엔드 확인].
 * API가 연결되면 함수 안쪽만 실제 요청으로 바꿉니다.
 */

const MOCK_DELAY_MS = 400;

/** 내 즐겨찾기 (최근에 즐겨찾기한 것이 위로) */
export async function getMyFavorites(): Promise<FavoriteCard[]> {
  return myFavorites.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** 즐겨찾기 해제 */
export async function removeFavorite(
  targetType: FavoriteTargetType,
  targetUuid: string,
): Promise<RemoveFavoriteResult> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
  void targetType;
  void targetUuid;
  return { ok: true };
}
