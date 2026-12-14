"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PRICE_MAX, PRICE_STEP, formatPrice } from "@/features/program/utils/filter-options";

type PriceRangeSliderProps = {
  minPrice: number;
  maxPrice: number;
  /** 손을 뗀 뒤(잠시 움직임이 없을 때) 한 번 부릅니다. */
  onCommit: (minPrice: number, maxPrice: number) => void;
};

/** 움직임이 멈춘 뒤 목록을 다시 부르기까지 기다리는 시간 */
const COMMIT_DELAY_MS = 400;

const thumbClassName =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white";
const inputClassName = `pointer-events-none absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2 appearance-none bg-transparent focus-visible:outline-none [&:focus-visible::-webkit-slider-thumb]:ring-2 [&:focus-visible::-webkit-slider-thumb]:ring-primary/30 ${thumbClassName}`;

/** 성인 1인 가격 범위를 양쪽 손잡이로 고르는 바 (5천 원 단위, 끝은 "이상") */
export default function PriceRangeSlider({ minPrice, maxPrice, onCommit }: PriceRangeSliderProps) {
  const t = useTranslations("Programs.filters");
  const language = useLocale();
  const [range, setRange] = useState({ min: minPrice, max: maxPrice });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const change = (next: { min: number; max: number }) => {
    setRange(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onCommit(next.min, next.max), COMMIT_DELAY_MS);
  };

  const left = (range.min / PRICE_MAX) * 100;
  const right = 100 - (range.max / PRICE_MAX) * 100;

  return (
    <div>
      <p aria-live="polite" className="text-sm font-medium text-ink">
        {formatPrice(range.min, language)} ~ {formatPrice(range.max, language)}
      </p>
      <div className="relative mt-4 h-5">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-border" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary"
          style={{ left: `${left}%`, right: `${right}%` }}
        />
        <input
          type="range"
          aria-label={t("minPrice")}
          aria-valuetext={formatPrice(range.min, language)}
          min={0}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={range.min}
          onChange={(event) =>
            change({ ...range, min: Math.min(Number(event.target.value), range.max) })
          }
          // 두 손잡이가 겹치면 오른쪽 끝 가까이에서는 최소 손잡이를 위로 올려 잡을 수 있게 합니다.
          className={`${inputClassName} ${range.min > PRICE_MAX / 2 ? "z-20" : "z-10"}`}
        />
        <input
          type="range"
          aria-label={t("maxPrice")}
          aria-valuetext={formatPrice(range.max, language)}
          min={0}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={range.max}
          onChange={(event) =>
            change({ ...range, max: Math.max(Number(event.target.value), range.min) })
          }
          className={`${inputClassName} z-[15]`}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{formatPrice(0, language)}</span>
        <span>{formatPrice(PRICE_MAX, language)}</span>
      </div>
    </div>
  );
}
