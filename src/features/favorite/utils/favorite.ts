import type {
  FavoriteCard,
  FavoriteResponse,
  FavoriteTargetType,
} from "@/features/favorite/types/favorite";

/** 즐겨찾기 탭: 사찰 / 프로그램 */
export const favoriteTabs: { id: FavoriteTargetType; label: string; emptyMessage: string }[] = [
  { id: "TEMPLE", label: "사찰", emptyMessage: "즐겨찾기한 사찰이 없어요." },
  { id: "PROGRAM", label: "프로그램", emptyMessage: "즐겨찾기한 프로그램이 없어요." },
];

/** 카드를 눌렀을 때 갈 상세 주소 */
export function getFavoriteHref(targetType: FavoriteTargetType, targetUuid: string): string {
  const id = encodeURIComponent(targetUuid);
  return targetType === "TEMPLE" ? `/temples/${id}` : `/programs/${id}`;
}

/** 빈 목록일 때 둘러볼 곳 */
export const favoriteBrowseLinks: Record<FavoriteTargetType, { href: string; label: string }> = {
  TEMPLE: { href: "/temples", label: "사찰 둘러보기" },
  PROGRAM: { href: "/programs", label: "프로그램 둘러보기" },
};

/** 카드에 넣을 사찰·프로그램 정보 (페이지가 사찰·프로그램 목록에서 만들어 넘깁니다) */
export type FavoriteCatalogItem = {
  name: string;
  caption: string;
  imageUrl: string | null;
};

/** 목록에서 찾지 못한 대상(판매 종료·삭제 등)에 보일 이름 */
const UNAVAILABLE_NAMES: Record<FavoriteTargetType, string> = {
  TEMPLE: "지금은 볼 수 없는 사찰",
  PROGRAM: "지금은 볼 수 없는 프로그램",
};

/**
 * 즐겨찾기 응답 + 사찰·프로그램 정보 → 카드.
 * 정보를 찾지 못한 대상도 카드로 남겨서 즐겨찾기를 해제할 수 있게 합니다.
 */
export function toFavoriteCards(
  favorites: FavoriteResponse[],
  catalog: Record<FavoriteTargetType, Map<string, FavoriteCatalogItem>>,
): FavoriteCard[] {
  return favorites.map((favorite) => {
    const item = catalog[favorite.targetType].get(favorite.targetUuid);
    return {
      targetType: favorite.targetType,
      targetUuid: favorite.targetUuid,
      createdAt: favorite.createdAt,
      name: item?.name ?? UNAVAILABLE_NAMES[favorite.targetType],
      caption: item?.caption ?? "상세 정보를 찾을 수 없어요",
      imageUrl: item?.imageUrl ?? null,
      available: Boolean(item),
    };
  });
}
