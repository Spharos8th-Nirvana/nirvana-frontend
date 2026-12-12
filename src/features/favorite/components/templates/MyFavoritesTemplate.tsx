"use client";

import Link from "next/link";
import { useState } from "react";
import { setFavoriteAction } from "@/actions/favorite";
import FavoriteCard from "@/features/favorite/components/molecules/FavoriteCard";
import type {
  FavoriteCard as FavoriteCardData,
  FavoriteTargetType,
} from "@/features/favorite/types/favorite";
import { favoriteBrowseLinks, favoriteTabs } from "@/features/favorite/utils/favorite";
import { publishFavoriteNotice } from "@/shared/utils/favorite-notice";

type MyFavoritesTemplateProps = {
  /** 서버에서 불러온 즐겨찾기 (최근에 즐겨찾기한 것부터) */
  favorites: FavoriteCardData[];
};

const cardKey = (card: FavoriteCardData) => `${card.targetType}-${card.targetUuid}`;

/** 마이페이지 즐겨찾기: 사찰 / 프로그램 탭 + 카드 목록 */
export default function MyFavoritesTemplate({
  favorites: initialFavorites,
}: MyFavoritesTemplateProps) {
  const [favorites, setFavorites] = useState(initialFavorites);
  const [activeTab, setActiveTab] = useState<FavoriteTargetType>("TEMPLE");
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const visibleFavorites = favorites.filter((card) => card.targetType === activeTab);
  const emptyMessage = favoriteTabs.find((tab) => tab.id === activeTab)?.emptyMessage;
  const browseLink = favoriteBrowseLinks[activeTab];

  // 하트를 누르면 서버에서 해제한 뒤 목록에서 뺍니다. 해제하는 동안 다른 카드는 누를 수 있습니다.
  const handleRemove = async (card: FavoriteCardData) => {
    const key = cardKey(card);
    if (removingKey === key) return;
    setRemovingKey(key);
    setNotice("");

    const result = await setFavoriteAction(card.targetType, card.targetUuid, false);
    setRemovingKey((current) => (current === key ? null : current));

    if (!result.ok) {
      setNotice(result.message);
      return;
    }
    setFavorites((current) => current.filter((item) => cardKey(item) !== key));
    setNotice(`즐겨찾기에서 뺐어요: ${card.name}`);
    publishFavoriteNotice({ kind: "removed" });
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
            const key = cardKey(card);
            return (
              <li key={key}>
                <FavoriteCard
                  card={card}
                  isRemoving={removingKey === key}
                  onRemove={() => void handleRemove(card)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
