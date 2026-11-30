import type { Metadata } from "next";
import { getMyFavorites } from "@/features/favorite/api/favorite-api";
import MyFavoritesTemplate from "@/features/favorite/components/templates/MyFavoritesTemplate";

export const metadata: Metadata = {
  title: "즐겨찾기",
};

/** 마이페이지 즐겨찾기 (임시 데이터) */
export default async function MyFavoritesPage() {
  const favorites = await getMyFavorites();

  return <MyFavoritesTemplate favorites={favorites} />;
}
