import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import { PinIcon } from "@/features/temple/components/atoms/TempleIcons";
import type { ExplorerTemple } from "@/features/temple/types/temple-explorer";
import { imageHoverZoomClassName } from "@/shared/components/ui/image-hover";

type TempleListCardProps = {
  temple: ExplorerTemple;
};

/**
 * 사찰 찾기 카드: 위에 사진(3:2), 아래에 지역 · 이름 · 주소 · 체험 수와 종류. 하트는 사진 오른쪽 위.
 * 모든 화면에서 같은 모양이고, 몇 열로 놓을지는 목록(TempleExplorer)이 정합니다.
 * 카드 전체가 사찰 상세 링크이고(제목 링크를 카드 크기로 넓힘), 하트만 그 위에서 따로 눌립니다.
 * 체험은 사찰 상세에서 이어서 보도록, 카드 안에 다른 곳으로 가는 링크를 두지 않습니다.
 */
export default function TempleListCard({ temple }: TempleListCardProps) {
  const t = useTranslations("Temples.card");
  const tCategory = useTranslations("Common.programCategories");

  return (
    <div className="group relative h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-transparent bg-white transition-[box-shadow,border-color] duration-200 ease-out group-hover:border-border group-hover:shadow-[0_14px_36px_rgba(23,45,34,0.10)] group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-primary motion-reduce:transition-none">
        <div className="relative aspect-[3/2] overflow-hidden bg-subtle">
          {temple.thumbnailUrl ? (
            // 원본 사진 대신 카드 크기에 맞게 줄인 사진을 받고, 화면에 가까워질 때 불러옵니다.
            <Image
              src={temple.thumbnailUrl}
              alt=""
              fill
              sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
              className={`object-cover ${imageHoverZoomClassName}`}
            />
          ) : (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center text-4xl text-sage-03"
            >
              ▧
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-col p-5">
          <p className="flex min-h-5 flex-wrap items-center gap-1.5 text-xs text-muted">
            {temple.regionName}
            {temple.status === "INACTIVE" && (
              <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-nav">
                {t("inactive")}
              </span>
            )}
          </p>
          <h3 className="mt-1 text-lg font-bold break-keep text-ink transition-colors group-hover:text-primary sm:text-xl">
            <Link
              href={`/temples/${encodeURIComponent(temple.templeUuid)}`}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl"
            >
              {temple.name}
            </Link>
          </h3>
          <p className="mt-1.5 flex gap-1 text-sm leading-6 text-muted">
            <PinIcon className="mt-1 size-4 shrink-0" />
            <span className="line-clamp-2 break-keep">{temple.address}</span>
          </p>

          {/* 진행 중인 체험 수와 종류. 모르면(일부만 받음) 숨김 */}
          {temple.programCount !== null && temple.programCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4">
              <span className="mr-1 text-xs font-semibold text-primary">
                {t("programCount", { count: temple.programCount })}
              </span>
              {temple.programCategories.length > 0 && (
                <ul aria-label={t("categoriesLabel")} className="flex flex-wrap gap-1.5">
                  {temple.programCategories.map((category) => (
                    <li
                      key={category}
                      className="rounded-full bg-sage-05 px-2.5 py-1 text-xs text-primary"
                    >
                      {tCategory(category)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </article>

      {/* 하트는 링크 밖(형제)에 두어 따로 눌립니다. */}
      <FavoriteButton
        target={{ targetType: "TEMPLE", targetUuid: temple.templeUuid, name: temple.name }}
        initialFavorited={temple.favorited}
      />
    </div>
  );
}
