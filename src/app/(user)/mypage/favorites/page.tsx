import type { Metadata } from "next";
import MyFavoritesTemplate from "@/features/favorite/components/templates/MyFavoritesTemplate";

export const metadata: Metadata = {
  title: "즐겨찾기",
};

/** 마이페이지 즐겨찾기 (임시: 브라우저 localStorage) */
export default function MyFavoritesPage() {
  return <MyFavoritesTemplate />;
}
