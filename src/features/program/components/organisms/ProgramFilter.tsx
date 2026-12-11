"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Program, ProgramCategoryCode } from "@/features/program/types/program";
import { PROGRAM_CATEGORY_LABELS } from "@/features/program/utils/program-mapper";
import type { RegionResponse } from "@/features/temple/types/temple";
import { sortOptions, toProgramSort } from "@/features/program/utils/filter-options";
import { saveProgramListUrl } from "@/features/program/utils/list-url";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import { formatWon } from "@/shared/utils/format";

type ProgramFilterProps = {
  programs: Program[];
  /** 로그인한 사람이 찜한 프로그램 uuid (하트 처음 상태) */
  favoriteProgramUuids: string[];
  regions: RegionResponse[];
  peopleFilterUnavailable: boolean;
};

function getStayLabel(program: Program) {
  return program.nights > 0 ? `${program.nights}박 ${program.nights + 1}일` : "당일 체험";
}

export default function ProgramFilter({ programs, favoriteProgramUuids, regions, peopleFilterUnavailable }: ProgramFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const params = useMemo(() => new URLSearchParams(paramsKey), [paramsKey]);
  const sort = toProgramSort(params.get("sort") ?? undefined);
  const selectedGroups = params.getAll("region");
  const selectedCategories = params.getAll("category");
  const nights = params.get("nights") ?? "";
  const selectedLanguage = params.get("language") === "1";
  const selectedRegionLabels = selectedGroups.map((group) => group.replace("·", " · "));

  useEffect(() => {
    saveProgramListUrl(`${pathname}${paramsKey ? `?${paramsKey}` : ""}`);
  }, [pathname, paramsKey]);

  const filteredPrograms = useMemo(() => {
    const sorted = [...programs];
    if (sort === "price-asc") sorted.sort((a, b) => a.adultPrice - b.adultPrice);
    if (sort === "price-desc") sorted.sort((a, b) => b.adultPrice - a.adultPrice);
    return sorted;
  }, [programs, sort]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(paramsKey);
    if (value === "recommended") next.delete(key);
    else if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.push(query ? `${pathname}?${query}#program-results` : `${pathname}#program-results`, { scroll: false });
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    for (const key of ["keyword", "date", "people"]) {
      const value = params.get(key);
      if (value) next.set(key, value);
    }
    const query = next.toString();
    router.push(query ? `${pathname}?${query}#program-results` : `${pathname}#program-results`, { scroll: false });
  };

  const favoriteUuids = new Set(favoriteProgramUuids);
  const regionLabelByCode = new Map(regions.map((region) => [region.code, region.name]));

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-5">
        <div>
          <div className="flex flex-wrap gap-x-2 text-sm text-muted">
            {selectedRegionLabels.length > 0 && <span>{selectedRegionLabels.join(", ")}</span>}
                        {selectedCategories.map((category) => <span key={category}>{PROGRAM_CATEGORY_LABELS[category as ProgramCategoryCode] ?? category}</span>)}
            {nights && <span>{nights === "0" ? "당일" : `${nights}박 이상`}</span>}
            {selectedLanguage && <span>외국어 안내 가능</span>}
            {!selectedRegionLabels.length && !selectedCategories.length && !nights && !selectedLanguage && <span>원하는 체험을 찾아보세요</span>}
          </div>
          <h2 className="mt-2 font-section-title text-2xl font-normal leading-tight text-primary sm:text-[28px]">{filteredPrograms.length}개의 체험</h2>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          <span>정렬</span>
          <select aria-label="결과 정렬" value={sort} onChange={(event) => updateParam("sort", event.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15">
            {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>

      {peopleFilterUnavailable && <p role="status" className="mt-4 rounded-xl bg-subtle px-4 py-3 text-sm leading-6 text-muted">인원별 잔여 좌석을 조회할 수 없어 인원 조건은 결과에 반영되지 않았습니다.</p>}

      {filteredPrograms.length ? (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {filteredPrograms.map((program) => {
            const regionName = regionLabelByCode.get(program.templeRegionCode);
            return (
              <article key={program.id} className="group pointer-events-none relative min-w-0">
                <Link href={`/programs/${program.id}`} aria-label={`${program.name} 상세 보기`} className="pointer-events-auto absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" />
                <div className="relative">
                  <div role="img" aria-label={`${program.temple} ${program.name}`} className="aspect-[1.38] overflow-hidden rounded-2xl bg-subtle bg-cover bg-center" style={{ backgroundImage: `url("${program.image}")` }}>
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">{getStayLabel(program)}</span>
                  </div>
                  <FavoriteButton target={{ targetType: "PROGRAM", targetUuid: program.id, name: program.name }} initialFavorited={favoriteUuids.has(program.id)} />
                </div>
                <div className="relative z-[1] pointer-events-none px-1 pt-4">
                  <p className="text-xs font-medium text-muted">{program.category} <span className="mx-1.5 text-border">·</span> {program.temple}{regionName ? ` · ${regionName}` : ""}</p>
                  <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-6 text-ink transition-colors group-hover:text-primary">{program.name}</h3>
                  <p className="mt-3 text-sm font-semibold tabular-nums text-primary">{formatWon(program.adultPrice)} <span className="font-normal text-muted">/ 1인</span></p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-sage-03 bg-white px-5 py-16 text-center">
          <p className="font-section-title text-lg text-primary">조건에 맞는 체험이 없습니다</p>
          <p className="mt-2 text-sm text-muted">필터를 조정하거나 초기화해 주세요.</p>
          <button type="button" onClick={clearFilters} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">필터 초기화</button>
        </div>
      )}
    </div>
  );
}
