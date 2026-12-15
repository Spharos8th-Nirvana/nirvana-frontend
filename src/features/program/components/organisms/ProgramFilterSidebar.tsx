"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import PriceRangeSlider from "@/features/program/components/molecules/PriceRangeSlider";
import { buttonClassName, textButtonClassName } from "@/shared/components/ui/Button";
import {
  PRICE_MAX,
  categoryOptions,
  regionGroupMessageKeys,
  regionGroupOptions,
  scheduleOptions,
  type ProgramListFilters,
} from "@/features/program/utils/filter-options";

type FilterState = Pick<
  ProgramListFilters,
  "nights" | "categories" | "regions" | "languageOnly" | "minPrice" | "maxPrice"
>;

type ProgramFilterSidebarProps = {
  filters: ProgramListFilters;
};

function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

const groupClassName = "border-b border-primary/10 pb-5 last:border-b-0 last:pb-0 md:pb-6";
const groupTitleClassName = "mb-3 font-section-description text-sm font-semibold text-primary";
const optionClassName =
  "flex cursor-pointer items-center gap-2.5 text-[15px] text-ink transition-colors hover:text-primary";
const checkboxClassName = "size-4 shrink-0 cursor-pointer accent-primary";

export default function ProgramFilterSidebar({ filters: initial }: ProgramFilterSidebarProps) {
  const t = useTranslations("Programs.filters");
  const tCategory = useTranslations("Common.programCategories");
  const tRegion = useTranslations("Programs.regionGroups");
  const { keyword, date, people } = initial;
  const router = useRouter();
  const panelId = useId();
  const [filters, setFilters] = useState<FilterState>(initial);
  const [mobileOpen, setMobileOpen] = useState(false);

  const apply = (next: FilterState) => {
    setFilters(next);
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (date) params.set("date", date);
    if (people > 0) params.set("people", String(people));
    if (next.nights) params.set("nights", next.nights);
    next.categories.forEach((value) => params.append("category", value));
    next.regions.forEach((value) => params.append("region", value));
    if (next.languageOnly) params.set("language", "1");
    if (next.minPrice > 0) params.set("minPrice", String(next.minPrice));
    if (next.maxPrice < PRICE_MAX) params.set("maxPrice", String(next.maxPrice));
    const query = params.toString();
    router.replace(`/programs${query ? `?${query}` : ""}#program-results`, { scroll: false });
  };

  const reset = () =>
    apply({
      nights: "",
      categories: [],
      regions: [],
      languageOnly: false,
      minPrice: 0,
      maxPrice: PRICE_MAX,
    });
  const selectedCount =
    (filters.nights ? 1 : 0) +
    filters.categories.length +
    filters.regions.length +
    (filters.languageOnly ? 1 : 0) +
    (filters.minPrice > 0 || filters.maxPrice < PRICE_MAX ? 1 : 0);

  return (
    <aside aria-label={t("title")} className="self-start md:sticky md:top-24">
      <div className="mb-4 hidden items-baseline justify-between md:flex">
        <h2 className="font-section-title text-xl font-normal text-primary">{t("title")}</h2>
        {selectedCount > 0 && (
          <button type="button" onClick={reset} className={textButtonClassName()}>
            {t("reset")}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        aria-controls={panelId}
        className="flex w-full items-center justify-between rounded-2xl bg-subtle px-5 py-4 text-left text-primary md:hidden"
      >
        <span className="flex items-center gap-2">
          <span className="font-section-title text-lg font-normal">{t("title")}</span>
          {selectedCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-white">
              {selectedCount}
            </span>
          )}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`transition-transform duration-300 motion-reduce:transition-none ${mobileOpen ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        id={panelId}
        className={`${mobileOpen ? "mt-2 flex" : "hidden"} flex-col gap-5 rounded-2xl bg-subtle p-5 md:mt-0 md:flex md:gap-6 md:p-6`}
      >
        <fieldset className={groupClassName}>
          <legend className={groupTitleClassName}>{t("category")}</legend>
          {/* 모바일은 2열로 줄여 필터 패널이 너무 길어지지 않게 합니다. */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:flex md:flex-col md:gap-3.5">
            {categoryOptions.map((option) => (
              <label key={option.value} className={optionClassName}>
                <input
                  type="checkbox"
                  checked={filters.categories.includes(option.value)}
                  onChange={() =>
                    apply({ ...filters, categories: toggleValue(filters.categories, option.value) })
                  }
                  className={checkboxClassName}
                />
                {tCategory(option.value)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={groupClassName}>
          <legend className={groupTitleClassName}>{t("schedule")}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-3 md:flex-col md:gap-3.5">
            {scheduleOptions.map((option) => (
              <label key={option.value} className={`${optionClassName} items-start`}>
                <input
                  type="radio"
                  name="program-results-nights"
                  value={option.value}
                  checked={filters.nights === option.value}
                  onChange={() => apply({ ...filters, nights: option.value })}
                  className={`${checkboxClassName} mt-1`}
                />
                <span>
                  <span className="block">{t(`scheduleOptions.${option.key}.label`)}</span>
                  {option.key !== "all" && (
                    <span className="mt-0.5 hidden text-xs leading-5 text-muted md:block">
                      {t(`scheduleOptions.${option.key}.hint`)}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={groupClassName}>
          <legend className={groupTitleClassName}>{t("price")}</legend>
          <PriceRangeSlider
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onCommit={(minPrice, maxPrice) => apply({ ...filters, minPrice, maxPrice })}
          />
        </fieldset>

        <fieldset className={groupClassName}>
          <legend className={groupTitleClassName}>{t("region")}</legend>
          <div className="grid grid-cols-3 gap-x-3 gap-y-3 md:grid-cols-2 md:gap-x-4 md:gap-y-3.5">
            {regionGroupOptions.map((region) => (
              <label key={region} className={optionClassName}>
                <input
                  type="checkbox"
                  checked={filters.regions.includes(region)}
                  onChange={() =>
                    apply({ ...filters, regions: toggleValue(filters.regions, region) })
                  }
                  className={checkboxClassName}
                />
                {tRegion(regionGroupMessageKeys[region])}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={`${groupClassName} md:border-b-0 md:pb-0`}>
          <legend className={groupTitleClassName}>{t("options")}</legend>
          <label className={optionClassName}>
            <input
              type="checkbox"
              checked={filters.languageOnly}
              onChange={(event) => apply({ ...filters, languageOnly: event.target.checked })}
              className={checkboxClassName}
            />
            {t("language")}
          </label>
        </fieldset>

        <div className="flex items-center justify-between md:hidden">
          <button
            type="button"
            onClick={reset}
            disabled={selectedCount === 0}
            className={textButtonClassName()}
          >
            {t("reset")}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className={buttonClassName({ variant: "secondary" })}
          >
            {t("showResults")}
          </button>
        </div>
      </div>
    </aside>
  );
}
