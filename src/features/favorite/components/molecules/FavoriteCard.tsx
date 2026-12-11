import Image from "next/image";
import Link from "next/link";
import type { FavoriteCard as FavoriteCardData } from "@/features/favorite/types/favorite";
import { getFavoriteHref } from "@/features/favorite/utils/favorite";

type FavoriteCardProps = {
  card: FavoriteCardData;
  isRemoving: boolean;
  onRemove: () => void;
};

/**
 * 즐겨찾기 카드: 사진 + 이름. 카드를 누르면 상세로, 하트를 누르면 즐겨찾기 해제
 * 사찰·프로그램 정보를 찾지 못한 카드(available false)는 상세로 가지 않고 해제만 할 수 있습니다.
 */
export default function FavoriteCard({ card, isRemoving, onRemove }: FavoriteCardProps) {
  return (
    <article className="group relative overflow-hidden rounded-default border border-border bg-surface transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] bg-subtle">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full items-center justify-center text-4xl text-sage-03"
          >
            ▧
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs text-muted wrap-anywhere">{card.caption}</p>
        <h3 className="mt-1 line-clamp-2 font-bold break-keep wrap-anywhere text-ink">
          {/* 카드 전체를 누를 수 있게 링크를 카드 크기로 넓힙니다. */}
          {card.available ? (
            <Link
              href={getFavoriteHref(card.targetType, card.targetUuid)}
              className="after:absolute after:inset-0"
            >
              {card.name}
            </Link>
          ) : (
            card.name
          )}
        </h3>
      </div>

      {/* 하트는 카드 링크보다 위(z-10)에 두어 따로 눌립니다. */}
      <button
        type="button"
        onClick={onRemove}
        disabled={isRemoving}
        aria-label={`${card.name} 즐겨찾기 해제`}
        aria-busy={isRemoving}
        className="absolute top-3 right-3 z-10 flex size-10 items-center justify-center rounded-full bg-[rgba(15,26,21,0.25)] text-[#D76855] shadow-sm backdrop-blur-sm transition-transform hover:scale-110 disabled:cursor-wait disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
        </svg>
      </button>
    </article>
  );
}
