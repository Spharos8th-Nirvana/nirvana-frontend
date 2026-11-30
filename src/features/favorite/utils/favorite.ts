import type { FavoriteTargetType } from "@/features/favorite/types/favorite";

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
