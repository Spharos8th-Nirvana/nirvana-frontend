"use client";

import Link from "next/link";
import { useState } from "react";
import FavoriteCard from "@/features/favorite/components/molecules/FavoriteCard";
import type {
  FavoriteCard as FavoriteCardData,
  FavoriteTargetType,
} from "@/features/favorite/types/favorite";
import { favoriteBrowseLinks, favoriteTabs } from "@/features/favorite/utils/favorite";
import { removeSavedFavorite, useFavorites } from "@/shared/hooks/useFavorites";

/** 마이페이지 즐겨찾기: 사찰 / 프로그램 탭 + 카드 목록 */
export default function MyFavoritesTemplate() {
  const favorites = useFavorites().toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [activeTab, setActiveTab] = useState<FavoriteTargetType>("TEMPLE");
  const [notice, setNotice] = useState("");

  const visibleFavorites = favorites.filter((card) => card.targetType === activeTab);
  const emptyMessage = favoriteTabs.find((tab) => tab.id === activeTab)?.emptyMessage;
  const browseLink = favoriteBrowseLinks[activeTab];

  const handleRemove = (card: FavoriteCardData) => {
    removeSavedFavorite(card.targetType, card.targetUuid);
    setNotice(`즐겨찾기에서 뺐어요: ${card.name}`);
  };

  return (
    <section>
      <h2 className="text-xl font-bold text-ink">즐겨찾기</h2>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {favoriteTabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const count = favorites.filter((card) => card.targetType === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-ink-nav hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label} {count}
            </button>
          );
        })}
        {/* 해제 결과를 화면 읽기 프로그램에도 알려 줍니다. 넓은 화면은 탭 오른쪽, 좁으면 다음 줄 */}
        <p role="status" className="text-sm text-muted sm:ml-auto">
          {notice}
        </p>
      </div>

      {visibleFavorites.length === 0 ? (
        <div className="mt-6 rounded-default border border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm text-muted">{emptyMessage}</p>
          <Link
            href={browseLink.href}
            className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4"
          >
            {browseLink.label}
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFavorites.map((card) => {
            const key = `${card.targetType}-${card.targetUuid}`;
            return (
              <li key={key}>
                <FavoriteCard
                  card={card}
                  isRemoving={false}
                  onRemove={() => handleRemove(card)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
