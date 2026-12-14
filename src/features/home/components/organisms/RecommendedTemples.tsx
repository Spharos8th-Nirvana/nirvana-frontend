import Link from "next/link";
import { useTranslations } from "next-intl";
import TempleListCard from "@/features/temple/components/molecules/TempleListCard";
import type { ExplorerTemple } from "@/features/temple/types/temple-explorer";

type RecommendedTemplesProps = {
  /** 사찰 찾기 카드와 같은 모양의 사찰 목록 (지역 이름 · 체험 수와 종류 · 찜 상태 포함) */
  temples: ExplorerTemple[];
};

export function RecommendedTemples({ temples }: RecommendedTemplesProps) {
  const t = useTranslations("Home.temples");

  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            TEMPLE
          </p>

          <div className="mt-3 flex items-end justify-between text-left">
            <h2 className="font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
              {t("title")}
            </h2>
          </div>

          <div className="mt-3 flex items-end justify-between gap-4 sm:mt-4">
            <p className="font-section-description text-xs leading-6 break-keep text-muted sm:text-sm">
              {t("description1")}
              <br />
              {t("description2")}
            </p>

            <Link
              href="/temples"
              className="shrink-0 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
            >
              {t("viewAll")}
            </Link>
          </div>
        </div>

        {/* 사찰 카드: 사찰 찾기와 같은 카드를 써서 두 화면이 한 가족처럼 보이게 합니다. */}
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {temples.map((temple) => (
            <li key={temple.templeUuid}>
              <TempleListCard temple={temple} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
