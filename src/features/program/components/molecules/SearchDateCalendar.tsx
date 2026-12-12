"use client";

import { useState } from "react";

type SearchDateCalendarProps = {
  /** 고른 날짜 YYYY-MM-DD. 없으면 "" */
  value: string;
  onChange: (date: string) => void;
};

const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

function toDateKey(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function todayKey() {
  const today = new Date();
  return toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
}

/** 검색 바의 날짜 선택 달력. 오늘 이전 날짜는 고를 수 없습니다. (모양은 예약 달력과 맞춤) */
export default function SearchDateCalendar({ value, onChange }: SearchDateCalendarProps) {
  const [today] = useState(todayKey);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [year, month] = (value || today).split("-").map(Number);
    return { year, monthIndex: month - 1 };
  });

  const { year, monthIndex } = currentMonth;
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const lastDate = new Date(year, monthIndex + 1, 0).getDate();
  const isCurrentMonth = toDateKey(year, monthIndex, 1) <= today.slice(0, 8) + "01";

  const moveMonth = (offset: number) => {
    const next = new Date(year, monthIndex + offset, 1);
    setCurrentMonth({ year: next.getFullYear(), monthIndex: next.getMonth() });
  };

  return (
    <section>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">
          {year}년 {monthIndex + 1}월
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            disabled={isCurrentMonth}
            aria-label="이전 달"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lg text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:text-sage-03 disabled:hover:bg-transparent"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            aria-label="다음 달"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-lg text-ink transition-colors hover:bg-subtle"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center">
        {weekDays.map((day) => (
          <div key={day} className="py-1.5 text-xs font-medium text-muted/70">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: firstDay }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}
        {Array.from({ length: lastDate }, (_, index) => index + 1).map((day) => {
          const dateKey = toDateKey(year, monthIndex, day);
          const isPast = dateKey < today;
          const isSelected = dateKey === value;

          return (
            <div key={day} className="flex justify-center py-0.5">
              <button
                type="button"
                disabled={isPast}
                onClick={() => onChange(dateKey)}
                aria-pressed={isSelected}
                aria-label={`${monthIndex + 1}월 ${day}일`}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSelected
                    ? "cursor-pointer bg-primary font-bold text-white"
                    : isPast
                      ? "cursor-not-allowed text-sage-03"
                      : `cursor-pointer text-ink hover:bg-subtle ${dateKey === today ? "font-bold underline underline-offset-4" : ""}`
                }`}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
