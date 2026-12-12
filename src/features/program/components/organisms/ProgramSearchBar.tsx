"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import SearchDateCalendar from "@/features/program/components/molecules/SearchDateCalendar";
import { SearchIcon } from "@/shared/components/ui/Icons";
import {
  MAX_PEOPLE,
  PRICE_MAX,
  parseProgramListFilters,
  regionGroupOptions,
  type ProgramListFilters,
  type ProgramRegionGroup,
} from "@/features/program/utils/filter-options";

type Segment = "where" | "when" | "who";
/** inline: 페이지 안의 기본 바, floating: 요약 바를 눌렀을 때 화면 위에 펼쳐지는 바 */
type Placement = "inline" | "floating";

type ProgramSearchBarProps = {
  /** 지금 주소의 검색 조건. 없으면(홈) 빈 조건으로 시작합니다. */
  initialValues?: ProgramListFilters;
  /** true면 바가 화면 위로 지나갔을 때 위쪽에 한 줄 요약 바를 띄웁니다. */
  collapsible?: boolean;
};

const EMPTY_FILTERS = parseProgramListFilters({});

/** 헤더가 보이는 동안에는 요약 바를 헤더(h-16) 아래로 내립니다. 헤더의 data-visible을 봅니다. */
const belowHeaderClassName = "[body:has([data-site-header][data-visible=true])_&]:translate-y-16";
/** 패널·요약 바가 나타날 때의 움직임: 살짝 작은 크기에서 커지며 나타납니다. */
const appearClassName =
  "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-[0.97] starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:scale-100";
const segmentLabelClassName = "block text-[11px] font-semibold tracking-wide text-ink";
const segmentValueClassName =
  "mt-0.5 block w-full min-w-0 truncate bg-transparent text-sm text-ink outline-none placeholder:text-muted";
/** 칸을 옮길 때 상자가 미끄러지는 속도. 눈으로 따라갈 수 있게 조금 여유 있게 둡니다. */
const panelClassName = `absolute inset-x-0 top-full z-30 mt-3 rounded-3xl border border-border bg-white p-6 shadow-[0_16px_40px_rgba(23,63,53,0.16)] transition-[opacity,scale,translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] starting:scale-[0.97] starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:scale-100`;
const panelLabels: Record<Segment, string> = {
  where: "지역으로 찾기",
  when: "날짜 선택",
  who: "인원 선택",
};
/**
 * 넓은 화면에서 상자(24rem)를 고른 칸 아래로 옮깁니다. 100cqw = 검색 바 안쪽 폭.
 * 어디로: 왼쪽 끝, 언제: 두 번째 칸 시작(마지막 3.5rem은 버튼 열), 누구와: 오른쪽 끝
 */
const panelPositionClassNames: Record<Segment, string> = {
  where: "origin-top-left",
  when: "origin-top md:translate-x-[calc((100cqw_-_3.5rem)_/_3_+_0.375rem)]",
  who: "origin-top-right md:translate-x-[calc(100cqw_+_0.75rem_-_24rem)]",
};
const stepperButtonClassName =
  "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-muted/40 disabled:hover:border-border";

function formatDate(date: string): string | null {
  if (!date) return null;
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일`;
}

function formatPeople(people: number): string | null {
  if (people <= 0) return null;
  return people >= MAX_PEOPLE ? `${MAX_PEOPLE}명 이상` : `${people}명`;
}

/** 홈과 프로그램 목록이 함께 쓰는 검색 바. 칸을 누르면 그 칸만 강조하고 아래에 패널을 엽니다. */
export default function ProgramSearchBar({
  initialValues = EMPTY_FILTERS,
  collapsible = false,
}: ProgramSearchBarProps) {
  const router = useRouter();
  const baseId = useId();
  const [keyword, setKeyword] = useState(initialValues.keyword);
  const [date, setDate] = useState(initialValues.date);
  const [people, setPeople] = useState(initialValues.people);
  const [regions, setRegions] = useState<ProgramRegionGroup[]>(initialValues.regions);
  const [active, setActive] = useState<Segment | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);
  const inlineRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const floatingKeywordRef = useRef<HTMLInputElement>(null);

  const livePlacement: Placement = isFloatingOpen ? "floating" : "inline";
  const whereText = keyword.trim() || regions.join(" · ") || "어디든";
  const dateText = formatDate(date);
  const peopleText = formatPeople(people);

  // 기본 바가 화면 위로 지나가면 요약 바로 바꿉니다. 스크롤마다 계산하지 않도록 IntersectionObserver를 씁니다.
  useEffect(() => {
    const target = inlineRef.current;
    if (!collapsible || !target) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsCompact(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      setIsFloatingOpen(false);
      setActive(null);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [collapsible]);

  // 패널이 열려 있으면 바깥을 누르거나 Esc를 눌러 닫습니다.
  useEffect(() => {
    if (!active && !isFloatingOpen) return;

    const close = () => {
      setActive(null);
      setIsFloatingOpen(false);
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (inlineRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [active, isFloatingOpen]);

  // 펼친 바는 스크롤을 조금만 움직여도 닫습니다. 바로 검색어를 칠 수 있게 입력칸에 커서를 둡니다.
  useEffect(() => {
    if (!isFloatingOpen) return;
    floatingKeywordRef.current?.focus();

    const startY = window.scrollY;
    const handleScroll = () => {
      if (Math.abs(window.scrollY - startY) > 40) {
        setIsFloatingOpen(false);
        setActive(null);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFloatingOpen]);

  const toggleRegion = (region: ProgramRegionGroup) => {
    setRegions((current) =>
      current.includes(region) ? current.filter((item) => item !== region) : [...current, region],
    );
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (date) params.set("date", date);
    if (people > 0) params.set("people", String(people));
    if (initialValues.nights) params.set("nights", initialValues.nights);
    initialValues.categories.forEach((category) => params.append("category", category));
    regions.forEach((region) => params.append("region", region));
    if (initialValues.languageOnly) params.set("language", "1");
    if (initialValues.minPrice > 0) params.set("minPrice", String(initialValues.minPrice));
    if (initialValues.maxPrice < PRICE_MAX) params.set("maxPrice", String(initialValues.maxPrice));

    setActive(null);
    setIsFloatingOpen(false);
    const query = params.toString();
    router.push(`/programs${query ? `?${query}` : ""}#program-results`);
  };

  const renderBar = (placement: Placement) => {
    const current = placement === livePlacement ? active : null;
    const id = (name: string) => `${baseId}-${placement}-${name}`;
    const segmentClassName = (segment: Segment) =>
      `relative block min-w-0 cursor-pointer rounded-2xl px-5 py-3 text-left transition-colors duration-150 md:rounded-full md:px-6 ${
        current === segment
          ? "bg-white shadow-[0_6px_20px_rgba(23,63,53,0.14)]"
          : current
            ? "hover:bg-sage-05"
            : "hover:bg-subtle"
      }`;
    // 칸 사이 세로선(칸 왼쪽에 그림). 마우스를 올린 칸의 양옆 선과, 칸을 하나 고르면 모든 선을 감춥니다.
    const dividerClassName = `md:before:absolute md:before:inset-y-3 md:before:left-0 md:before:w-px md:before:bg-border md:before:transition-opacity md:before:duration-150 md:hover:before:opacity-0 md:[:hover+&]:before:opacity-0 ${
      current ? "md:before:opacity-0" : ""
    }`;

    return (
      <form
        role="search"
        aria-label="체험 프로그램 검색"
        onSubmit={handleSearch}
        className={`@container relative grid grid-cols-1 gap-1 rounded-3xl border border-border p-1.5 shadow-[0_12px_35px_rgba(23,63,53,0.10)] transition-colors duration-200 md:grid-cols-[1fr_1fr_1fr_3.5rem] md:items-center md:gap-0 md:rounded-full ${
          current ? "bg-subtle" : "bg-white"
        }`}
      >
        <label htmlFor={id("keyword")} className={segmentClassName("where")}>
          <span className={segmentLabelClassName}>어디로 떠날까요?</span>
          <input
            ref={placement === "floating" ? floatingKeywordRef : undefined}
            id={id("keyword")}
            type="text"
            value={keyword}
            maxLength={50}
            onChange={(event) => setKeyword(event.target.value)}
            onFocus={() => setActive("where")}
            placeholder={regions.length > 0 ? regions.join(" · ") : "지역 또는 사찰 이름"}
            className={segmentValueClassName}
          />
        </label>

        <button
          type="button"
          onClick={() => setActive(current === "when" ? null : "when")}
          aria-expanded={current === "when"}
          aria-controls={id("panel")}
          className={`${segmentClassName("when")} ${dividerClassName} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
        >
          <span className={segmentLabelClassName}>언제 떠날까요?</span>
          <span className={`${segmentValueClassName} ${dateText ? "" : "text-muted"}`}>
            {dateText ?? "날짜 추가"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActive(current === "who" ? null : "who")}
          aria-expanded={current === "who"}
          aria-controls={id("panel")}
          className={`${segmentClassName("who")} ${dividerClassName} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:col-span-2 md:pr-32`}
        >
          <span className={segmentLabelClassName}>누구와 함께?</span>
          <span className={`${segmentValueClassName} ${peopleText ? "" : "text-muted"}`}>
            {peopleText ?? "인원 추가"}
          </span>
        </button>

        {/*
          넓은 화면: 버튼은 누구와 칸 오른쪽 안에 올립니다(칸을 고르면 흰 박스가 버튼까지 감쌈).
          버튼 폭은 늘 같게 두고 clip-path로 둥근 돋보기만 보이다가, 칸을 고르면 왼쪽으로 펼쳐지며 "검색" 글자가 나타납니다.
        */}
        <div className="p-1 md:absolute md:top-1/2 md:right-3 md:h-12 md:w-28 md:-translate-y-1/2 md:p-0">
          <button
            type="submit"
            aria-label="프로그램 검색"
            className={`flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-[15px] font-semibold text-white transition-[background-color,clip-path] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:absolute md:top-0 md:right-0 md:w-28 md:flex-row-reverse md:justify-start md:gap-0 md:px-0 ${
              current
                ? "md:[clip-path:inset(0_round_9999px)]"
                : "md:[clip-path:inset(0_0_0_calc(100%_-_3rem)_round_9999px)]"
            }`}
          >
            {/* 넓은 화면에서는 돋보기를 버튼 오른쪽 끝 48px 칸(접혔을 때 보이는 동그라미) 가운데에 둡니다. */}
            <span className="flex shrink-0 items-center justify-center md:h-12 md:w-12">
              <SearchIcon size={18} />
            </span>
            <span
              className={`transition-opacity duration-200 ${current ? "opacity-100" : "md:opacity-0"}`}
            >
              검색
            </span>
          </button>
        </div>

        {/*
          지역·인원 패널은 한 상자를 같이 씁니다. 어디로 ↔ 누구와로 옮기면 상자가 닫혔다 열리지 않고
          옆으로 미끄러지며 내용만 바뀝니다. (100cqw = 검색 바 폭, 넓은 화면에서만)
        */}
        {current && (
          <div
            id={id("panel")}
            role="group"
            aria-label={panelLabels[current]}
            className={`${panelClassName} md:right-auto md:w-[24rem] ${
              panelPositionClassNames[current]
            }`}
          >
            <div key={current} className="transition-opacity duration-300 starting:opacity-0">
              {current === "where" ? (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">지역으로 찾기</p>
                    {regions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setRegions([])}
                        className="cursor-pointer text-xs text-muted underline underline-offset-2 hover:text-ink"
                      >
                        선택 지우기
                      </button>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {regionGroupOptions.map((region) => {
                      const selected = regions.includes(region);
                      return (
                        <button
                          key={region}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleRegion(region)}
                          className={`cursor-pointer rounded-full border px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            selected
                              ? "border-primary bg-primary font-semibold text-white"
                              : "border-border text-ink hover:border-primary"
                          }`}
                        >
                          {region}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-xs text-muted">
                    여러 지역을 고를 수 있고, 검색어와 함께 찾을 수 있어요.
                  </p>
                </>
              ) : current === "when" ? (
                <SearchDateCalendar
                  value={date}
                  onChange={(nextDate) => {
                    // 날짜를 고르면 다음 칸(누구와)으로 넘어갑니다.
                    setDate(nextDate);
                    setActive("who");
                  }}
                />
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">인원</p>
                    <p className="mt-0.5 text-xs text-muted">함께 체험할 사람 수</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPeople((count) => Math.max(count - 1, 0))}
                      disabled={people === 0}
                      aria-label="인원 줄이기"
                      className={stepperButtonClassName}
                    >
                      −
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-14 text-center text-sm font-semibold text-ink"
                    >
                      {peopleText ?? "0명"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPeople((count) => Math.min(count + 1, MAX_PEOPLE))}
                      disabled={people >= MAX_PEOPLE}
                      aria-label="인원 늘리기"
                      className={stepperButtonClassName}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </form>
    );
  };

  const isCompactVisible = collapsible && isCompact && !isFloatingOpen;

  return (
    <>
      <div ref={inlineRef} className="relative">
        {renderBar("inline")}
      </div>

      {collapsible && (
        <div
          className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${belowHeaderClassName}`}
        >
          <button
            type="button"
            inert={!isCompactVisible}
            onClick={() => {
              setIsFloatingOpen(true);
              setActive("where");
            }}
            aria-label={`검색 조건 열기: ${whereText}, ${dateText ?? "날짜 추가"}, ${peopleText ?? "인원 추가"}`}
            className={`flex max-w-full cursor-pointer items-center gap-1 rounded-full border border-border bg-white py-1.5 pr-1.5 pl-2 shadow-[0_8px_24px_rgba(23,63,53,0.14)] transition-[opacity,translate,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:shadow-[0_10px_28px_rgba(23,63,53,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-opacity ${
              isCompactVisible
                ? "pointer-events-auto opacity-100"
                : "-translate-y-2 scale-[0.97] opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100"
            }`}
          >
            <span className="flex min-w-0 items-center divide-x divide-border text-sm">
              <span className="truncate px-3 font-semibold text-ink">{whereText}</span>
              <span className="hidden px-3 whitespace-nowrap text-ink sm:inline">
                {dateText ?? "날짜 추가"}
              </span>
              <span className="px-3 whitespace-nowrap text-muted">{peopleText ?? "인원 추가"}</span>
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <SearchIcon size={14} />
            </span>
          </button>
        </div>
      )}

      {isFloatingOpen && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-primary/25 transition-opacity duration-200 starting:opacity-0"
          />
          <div
            className={`fixed inset-x-0 top-3 z-40 px-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${belowHeaderClassName}`}
          >
            <div ref={floatingRef} className={`mx-auto max-w-5xl origin-top ${appearClassName}`}>
              {renderBar("floating")}
            </div>
          </div>
        </>
      )}
    </>
  );
}
