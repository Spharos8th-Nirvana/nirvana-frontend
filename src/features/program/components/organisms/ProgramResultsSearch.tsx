"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon, SearchIcon, UsersIcon } from "@/shared/components/ui/Icons";
import type { ProgramCategoryCode } from "@/features/program/types/program";
import type { ProgramSort } from "@/features/program/utils/filter-options";

export type ProgramResultsSearchValues = {
  keyword: string;
  date: string;
  people: number;
  nights: string;
  categories: ProgramCategoryCode[];
  regions: string[];
  languageOnly: boolean;
  sort: ProgramSort;
};

type ProgramResultsSearchProps = {
  initialValues: ProgramResultsSearchValues;
};

const fieldClassName =
  "relative min-w-0 rounded-lg px-4 py-3 transition-colors hover:bg-background focus-within:bg-subtle md:px-6";
const dividedFieldClassName =
  "before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-border before:transition-opacity focus-within:before:opacity-0 [:focus-within+&]:before:opacity-0 md:before:inset-x-auto md:before:inset-y-3 md:before:left-0 md:before:h-auto md:before:w-px";
const fieldLabelClassName = "mb-1.5 block text-[11px] font-semibold tracking-wide text-muted";
const fieldValueClassName = "min-w-0 w-full bg-transparent text-[15px] font-medium outline-none";
const stepperButtonClassName =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:border-border disabled:text-muted/40 md:h-8 md:w-8";
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 4;

function MinusIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>;
}

function PlusIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}

export default function ProgramResultsSearch({ initialValues }: ProgramResultsSearchProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(initialValues.keyword);
  const [selectedDate, setSelectedDate] = useState(initialValues.date);
  const [people, setPeople] = useState(Math.min(Math.max(initialValues.people, 0), MAX_PEOPLE));

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (selectedDate) params.set("date", selectedDate);
    if (people > 0) params.set("people", String(people));
    if (initialValues.nights) params.set("nights", initialValues.nights);
    initialValues.categories.forEach((category) => params.append("category", category));
    initialValues.regions.forEach((region) => params.append("region", region));
    if (initialValues.languageOnly) params.set("language", "1");
    if (initialValues.sort !== "recommended") params.set("sort", initialValues.sort);
    const query = params.toString();
    router.push(`/programs${query ? `?${query}` : ""}#program-results`);
  };

  return (
    <section className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto rounded-xl bg-white p-2 shadow-[0_12px_35px_rgba(23,63,53,0.10)]">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center">
          <label className={`${fieldClassName} cursor-text`}>
            <span className={fieldLabelClassName}>어디로 떠날까요?</span>
            <div className="flex items-center gap-2.5">
              <SearchIcon size={18} className="shrink-0 text-muted" />
              <input type="text" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="지역 또는 사찰 이름" className={`${fieldValueClassName} text-ink placeholder:text-muted/70`} />
            </div>
          </label>

          <label className={`${fieldClassName} ${dividedFieldClassName}`}>
            <span className={fieldLabelClassName}>언제 떠날까요?</span>
            <div className="flex items-center gap-2.5">
              <CalendarIcon size={18} className="shrink-0 text-muted" />
              <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} aria-label="체험 날짜 선택" className={`${fieldValueClassName} cursor-pointer ${selectedDate ? "text-ink" : "text-muted/70"}`} />
            </div>
          </label>

          <div role="group" aria-labelledby="program-results-people-label" className={`${fieldClassName} ${dividedFieldClassName}`}>
            <span id="program-results-people-label" className={fieldLabelClassName}>누구와 함께?</span>
            <div className="flex items-center gap-2.5">
              <UsersIcon size={18} className="shrink-0 text-muted" />
              <span aria-live="polite" className={`min-w-0 flex-1 truncate text-[15px] font-medium ${people > 0 ? "text-ink" : "text-muted/70"}`}>
                {people === 0 ? "인원 선택" : people >= MAX_PEOPLE ? `${MAX_PEOPLE}명 이상` : `${people}명`}
              </span>
              <div className="-my-2 flex items-center gap-2.5 md:-my-1.5 md:gap-2">
                <button type="button" onClick={() => setPeople((count) => count <= MIN_PEOPLE ? 0 : count - 1)} disabled={people === 0} aria-label="인원 줄이기" className={stepperButtonClassName}><MinusIcon /></button>
                <button type="button" onClick={() => setPeople((count) => Math.min(count + 1, MAX_PEOPLE))} disabled={people >= MAX_PEOPLE} aria-label="인원 늘리기" className={stepperButtonClassName}><PlusIcon /></button>
              </div>
            </div>
          </div>

          <div className="p-2 md:pl-3">
            <button type="button" onClick={handleSearch} aria-label="프로그램 검색" className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-14 md:w-auto">
              <SearchIcon size={18} /> 검색
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
