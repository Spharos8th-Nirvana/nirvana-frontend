"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { searchProgramsAction } from "@/actions/program-list";
import type { Program, ProgramListResult } from "@/features/program/types/program";
import type { RegionResponse } from "@/features/temple/types/temple";
import {
  formatPriceRange,
  regionGroupMessageKeys,
  scheduleOptions,
  type ProgramListFilters,
} from "@/features/program/utils/filter-options";
import { saveProgramListUrl } from "@/features/program/utils/list-url";
import { buttonClassName } from "@/shared/components/ui/Button";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import { imageHoverZoomClassName } from "@/shared/components/ui/image-hover";
import { formatWon } from "@/shared/utils/format";

type ProgramFilterProps = {
  /** 서버에서 불러온 첫 묶음 */
  initialResult: ProgramListResult;
  filters: ProgramListFilters;
  regions: RegionResponse[];
};

/** 선택한 필터 하나. 라임 칩으로 눈에 띄게 보여 주고, 누르면 그 필터만 해제합니다. */
function SelectedFilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const t = useTranslations("Programs.list");
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={t("removeFilter", { label })}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-action pr-2 pl-3 text-xs font-semibold whitespace-nowrap text-primary transition-[background-color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#c6e070] active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:active:scale-100"
    >
      {label}
      <span aria-hidden="true" className="text-sm leading-none">
        ×
      </span>
    </button>
  );
}

export default function ProgramFilter({ initialResult, filters, regions }: ProgramFilterProps) {
  const t = useTranslations("Programs.list");
  const tFilter = useTranslations("Programs.filters");
  const tCategory = useTranslations("Common.programCategories");
  const tRegion = useTranslations("Programs.regionGroups");
  const language = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const params = useMemo(() => new URLSearchParams(paramsKey), [paramsKey]);
  const selectedRegionLabels = filters.regions.map((group) =>
    tRegion(regionGroupMessageKeys[group]),
  );
  const nightsOption = scheduleOptions.find(
    (option) => option.value === filters.nights && option.value,
  );
  const nightsLabel = nightsOption
    ? tFilter(`scheduleOptions.${nightsOption.key}.label`)
    : undefined;
  const priceLabel = formatPriceRange(filters.minPrice, filters.maxPrice, language);

  const [programs, setPrograms] = useState<Program[]>(
    initialResult.ok ? initialResult.programs : [],
  );
  const [favoriteUuids, setFavoriteUuids] = useState(
    () => new Set(initialResult.ok ? initialResult.favoriteProgramUuids : []),
  );
  const [nextCursor, setNextCursor] = useState(initialResult.ok ? initialResult.nextCursor : null);
  const [peopleFilterUnavailable, setPeopleFilterUnavailable] = useState(
    initialResult.ok && initialResult.peopleFilterUnavailable,
  );
  const [error, setError] = useState(initialResult.ok ? null : initialResult.message);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveProgramListUrl(`${pathname}${paramsKey ? `?${paramsKey}` : ""}`);
  }, [pathname, paramsKey]);

  // 다음 묶음을 불러와 뒤에 붙입니다. (이미 불러오는 중이면 무시)
  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    const result = await searchProgramsAction(filters, nextCursor);
    loadingRef.current = false;
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setPrograms((current) => {
      const shown = new Set(current.map((program) => program.id));
      return [...current, ...result.programs.filter((program) => !shown.has(program.id))];
    });
    setFavoriteUuids((current) => new Set([...current, ...result.favoriteProgramUuids]));
    setNextCursor(result.nextCursor);
    if (result.peopleFilterUnavailable) setPeopleFilterUnavailable(true);
  }, [filters, nextCursor]);

  // 목록 끝 표시가 화면 가까이 오면 다음 묶음을 불러옵니다. 불러온 뒤에도 보이면 이어서 불러옵니다.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !nextCursor || error) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, nextCursor, error]);

  const clearFilters = () => {
    const next = new URLSearchParams();
    for (const key of ["keyword", "date", "people"]) {
      const value = params.get(key);
      if (value) next.set(key, value);
    }
    const query = next.toString();
    router.push(query ? `${pathname}?${query}#program-results` : `${pathname}#program-results`, {
      scroll: false,
    });
  };

  // 선택한 필터 칩의 ×: 그 조건만 주소에서 빼고 다시 검색합니다. value가 있으면 여러 개 중 그 값만 뺍니다.
  const removeFilter = (keys: string[], value?: string) => {
    const next = new URLSearchParams(params);
    for (const key of keys) {
      const rest = value === undefined ? [] : next.getAll(key).filter((item) => item !== value);
      next.delete(key);
      rest.forEach((item) => next.append(key, item));
    }
    const query = next.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}#program-results`, { scroll: false });
  };

  const regionLabelByCode = new Map(regions.map((region) => [region.code, region.name]));
  const hasFilter =
    selectedRegionLabels.length > 0 ||
    filters.categories.length > 0 ||
    !!nightsLabel ||
    filters.languageOnly ||
    !!priceLabel;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-5">
        <div>
          {hasFilter ? (
            <ul
              aria-label={t("selectedFilters")}
              className="-mx-1 flex h-7 gap-1.5 overflow-x-auto px-1 [scrollbar-width:none]"
            >
              {filters.regions.map((region, index) => (
                <li key={region}>
                  <SelectedFilterChip
                    label={selectedRegionLabels[index]}
                    onRemove={() => removeFilter(["region"], region)}
                  />
                </li>
              ))}
              {filters.categories.map((category) => (
                <li key={category}>
                  <SelectedFilterChip
                    label={tCategory(category)}
                    onRemove={() => removeFilter(["category"], category)}
                  />
                </li>
              ))}
              {nightsLabel && (
                <li>
                  <SelectedFilterChip
                    label={nightsLabel}
                    onRemove={() => removeFilter(["nights"])}
                  />
                </li>
              )}
              {priceLabel && (
                <li>
                  <SelectedFilterChip
                    label={priceLabel}
                    onRemove={() => removeFilter(["minPrice", "maxPrice"])}
                  />
                </li>
              )}
              {filters.languageOnly && (
                <li>
                  <SelectedFilterChip
                    label={tFilter("language")}
                    onRemove={() => removeFilter(["language"])}
                  />
                </li>
              )}
            </ul>
          ) : (
            <p className="flex h-7 items-center text-sm text-muted">{t("hint")}</p>
          )}
          <h2 className="mt-2 font-section-title text-2xl font-normal leading-tight text-primary sm:text-[28px]">
            {t("title")}
          </h2>
        </div>
      </div>

      {peopleFilterUnavailable && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-subtle px-4 py-3 text-sm leading-6 text-muted"
        >
          {t("peopleUnavailable")}
        </p>
      )}

      {programs.length ? (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {programs.map((program) => {
            const regionName = regionLabelByCode.get(program.templeRegionCode);
            return (
              <article key={program.id} className="group pointer-events-none relative min-w-0">
                <Link
                  href={`/programs/${program.id}`}
                  aria-label={t("detailLabel", { name: program.name })}
                  className="pointer-events-auto absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                />
                <div className="relative">
                  <div
                    role="img"
                    aria-label={`${program.temple} ${program.name}`}
                    className="relative aspect-[1.38] overflow-hidden rounded-2xl bg-subtle"
                  >
                    {/* 마우스를 올리면 사진이 살짝 커져 지금 고른 카드임을 보여 줍니다. (마우스 기기만)
                        원본 사진 대신 카드 크기에 맞게 줄인 사진을 받고, 화면에 가까워질 때 불러옵니다. */}
                    <Image
                      src={program.image}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw"
                      className={`object-cover ${imageHoverZoomClassName}`}
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
                      {program.nights > 0
                        ? t("stay", { nights: program.nights, days: program.nights + 1 })
                        : t("dayTrip")}
                    </span>
                  </div>
                  <FavoriteButton
                    target={{ targetType: "PROGRAM", targetUuid: program.id, name: program.name }}
                    initialFavorited={favoriteUuids.has(program.id)}
                  />
                </div>
                <div className="relative z-[1] pointer-events-none px-1 pt-4">
                  <p className="text-xs font-medium text-muted">
                    {tCategory(program.categoryCode)} <span className="mx-1.5 text-border">·</span>{" "}
                    {program.temple}
                    {regionName ? ` · ${regionName}` : ""}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-6 text-ink underline-offset-4 transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary [@media(hover:hover)_and_(pointer:fine)]:group-hover:underline">
                    {program.name}
                  </h3>
                  <p className="mt-3 text-sm font-semibold tabular-nums text-primary">
                    {formatWon(program.adultPrice, language)}{" "}
                    <span className="font-normal text-muted">{t("perPerson")}</span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : !nextCursor && !error ? (
        <div className="mt-6 rounded-2xl border border-dashed border-sage-03 bg-white px-5 py-16 text-center">
          <p className="font-section-title text-lg text-primary">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
          <button
            type="button"
            onClick={clearFilters}
            className={buttonClassName({ variant: "secondary", className: "mt-5" })}
          >
            {t("resetFilters")}
          </button>
        </div>
      ) : null}

      {nextCursor && !error && <div ref={sentinelRef} aria-hidden="true" className="h-px" />}
      {loading && (
        <p role="status" className="mt-8 text-center text-sm text-muted">
          {t("loadingMore")}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="mt-8 flex flex-col items-center gap-3 text-center text-sm text-muted"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => (nextCursor ? void loadMore() : router.refresh())}
            className={buttonClassName({ variant: "outline" })}
          >
            {t("retry")}
          </button>
        </div>
      )}
      {!nextCursor && !error && programs.length > 0 && (
        <p className="mt-10 text-center text-sm text-muted">{t("allShown")}</p>
      )}
    </div>
  );
}
