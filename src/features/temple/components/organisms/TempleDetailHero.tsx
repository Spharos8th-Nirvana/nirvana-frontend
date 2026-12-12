import Link from "next/link";
import { ArrowIcon } from "@/features/temple/components/atoms/TempleIcons";
import TempleHeroPhoto from "@/features/temple/components/molecules/TempleHeroPhoto";
import { PRESSABLE } from "@/features/temple/utils/temple-detail-style";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";

type TempleDetailHeroProps = {
  templeUuid: string;
  name: string;
  /** 지역 이름 (예: 경남). 모르면 빈 값 */
  regionName: string;
  address: string;
  /** 대표 사진. 없으면 사진 없이 이름만 */
  coverImage: string | null;
  initialFavorited: boolean;
};

/** 첫 화면: 사찰 찾기 링크·찜 버튼 → 큰 사찰 이름 → 지역 · 주소 → 둥근 대표 사진 */
export default function TempleDetailHero({
  templeUuid,
  name,
  regionName,
  address,
  coverImage,
  initialFavorited,
}: TempleDetailHeroProps) {
  return (
    <section aria-labelledby="temple-name" className="px-4 pt-5 md:px-8 md:pt-6">
      <div className="flex items-center justify-between">
        <Link
          href="/temples"
          className={`-ml-2 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-sm text-muted hover:text-primary ${PRESSABLE}`}
        >
          <ArrowIcon direction="left" />
          사찰 찾기
        </Link>
        <FavoriteButton
          variant="labeled"
          target={{ targetType: "TEMPLE", targetUuid: templeUuid, name }}
          initialFavorited={initialFavorited}
        />
      </div>

      <h1
        id="temple-name"
        className="mt-6 text-center font-section-title text-4xl leading-tight sm:text-5xl font-normal tracking-[-0.02em] text-primary md:mt-4"
      >
        {name}
      </h1>
      {regionName || address ? (
        <p className="mx-auto mt-3 max-w-md text-center font-section-description text-sm leading-6 text-balance text-muted md:text-base md:leading-7">
          {regionName ? <span className="font-medium text-ink">{regionName}</span> : null}
          {regionName && address ? <span aria-hidden="true"> · </span> : null}
          {address}
        </p>
      ) : null}

      {coverImage ? <TempleHeroPhoto src={coverImage} alt={`${name} 풍경`} /> : null}
    </section>
  );
}
