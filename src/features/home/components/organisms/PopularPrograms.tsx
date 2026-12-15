"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { Program, ProgramCategoryCode } from "@/features/program/types/program";
import { buttonClassName, chipClassName } from "@/shared/components/ui/Button";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import { imageHoverZoomClassName } from "@/shared/components/ui/image-hover";
import { formatWon } from "@/shared/utils/format";

type PopularProgramsProps = {
  programs: Program[];
  /** 로그인한 사람이 찜한 프로그램 uuid (하트 처음 상태) */
  favoriteProgramUuids: string[];
};

export function PopularPrograms({ programs, favoriteProgramUuids }: PopularProgramsProps) {
  // 분류를 바꿔 카드가 다시 그려져도 하트 상태가 유지되도록 여기서 기억합니다.
  const [favoriteUuids, setFavoriteUuids] = useState(() => new Set(favoriteProgramUuids));
  const t = useTranslations("Home.programs");
  const language = useLocale();
  const tCategory = useTranslations("Common.programCategories");
  const [selectedCategory, setSelectedCategory] = useState<ProgramCategoryCode | "ALL">("ALL");

  // 분류 버튼은 받은 프로그램에 실제로 있는 분류만 보여 줍니다. (값은 분류 코드, 글자는 언어별)
  const categories = ["ALL" as const, ...new Set(programs.map((program) => program.categoryCode))];
  const categoryLabel = (code: ProgramCategoryCode | "ALL") =>
    code === "ALL" ? t("all") : tCategory(code);

  const filteredPrograms =
    selectedCategory === "ALL"
      ? programs
      : programs.filter((program) => program.categoryCode === selectedCategory);

  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            CURATED FOR YOU
          </p>

          <h2 className="mt-3 font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
            {t("title")}
          </h2>

          {/* 다른 섹션처럼 '모두 둘러보기'는 설명글 아래쪽 줄과 나란히 오른쪽에 둡니다. */}
          <div className="mt-3 flex items-end justify-between gap-4 sm:mt-4">
            <p className="font-section-description text-xs leading-6 break-keep text-muted sm:text-sm">
              {t("description")}
            </p>

            <Link
              href="/programs"
              className="shrink-0 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
            >
              {t("viewAll")}
            </Link>
          </div>
        </div>

        {/* 카테고리 */}
        <div className="mt-6 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:mt-8 sm:px-0">
          <div className="flex w-max gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={chipClassName({ selected: selectedCategory === category })}
              >
                {categoryLabel(category)}
              </button>
            ))}
          </div>
        </div>

        {/* 프로그램 카드 */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {filteredPrograms.length > 0 ? (
            filteredPrograms.map((program) => (
              <article
                key={program.id}
                className="group relative overflow-hidden rounded-3xl border border-transparent bg-white transition-[box-shadow,border-color] duration-200 ease-out hover:border-border hover:shadow-[0_14px_36px_rgba(23,45,34,0.10)] motion-reduce:transition-none group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-primary"
              >
                <Link
                  href={`/programs/${program.id}`}
                  aria-label={t("detailLabel", { name: program.name })}
                  className="absolute inset-0 z-10"
                />
                {/* 프로그램 이미지 */}
                <div className="relative aspect-[3/2] overflow-hidden bg-subtle">
                  <Image
                    src={program.image}
                    alt={program.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className={`object-cover ${imageHoverZoomClassName}`}
                  />

                  <FavoriteButton
                    target={{ targetType: "PROGRAM", targetUuid: program.id, name: program.name }}
                    initialFavorited={favoriteUuids.has(program.id)}
                    onFavoritedChange={(favorited) =>
                      setFavoriteUuids((current) => {
                        const next = new Set(current);
                        if (favorited) next.add(program.id);
                        else next.delete(program.id);
                        return next;
                      })
                    }
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs text-primary">
                    {categoryLabel(program.categoryCode)}
                  </span>
                </div>

                {/* 프로그램 정보 */}
                <div className="p-5">
                  <p className="text-xs text-muted">{program.temple}</p>

                  <h3 className="mt-2 h-14 overflow-hidden line-clamp-2 font-serif text-base font-semibold leading-7 text-primary sm:text-lg">
                    {program.name}
                  </h3>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="font-semibold text-primary">
                      {formatWon(program.adultPrice, language)}
                      <span className="ml-1 text-xs font-normal text-muted">{t("perPerson")}</span>
                    </p>

                    <Link
                      href={`/programs/${program.id}`}
                      aria-label={t("detailLabel", { name: program.name })}
                      className={buttonClassName({ variant: "outline", size: "iconSm" })}
                    >
                      →
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <p className="text-lg font-semibold text-primary">{t("emptyTitle")}</p>
              <p className="mt-2 text-sm text-muted">{t("emptyDescription")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
