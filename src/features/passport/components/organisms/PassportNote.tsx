"use client";

import { useEffect, useRef, useState } from "react";
import PassportNotePage from "@/features/passport/components/molecules/PassportNotePage";
import type { MyPassport, PassportRegionGroup } from "@/features/passport/types/passport";
import {
  countStampsByRegion,
  formatStampDate,
  getNoteItems,
  getRegionLabel,
  passportPages,
  passportRegions,
} from "@/features/passport/utils/passport";

type PassportNoteProps = {
  passport: MyPassport;
  /** 보여 줄 쪽 (0: 첫 장, 1~7: 지역) */
  pageIndex: number;
  onPageChange: (pageIndex: number) => void;
};

/** 쪽이 넘어가는 중일 때: 어느 쪽에서 어느 쪽으로, 앞으로(next) 또는 뒤로(prev) */
type Flip = { from: number; to: number; direction: "next" | "prev" };

const FLIP_DURATION_MS = 900;
const STITCH_POSITIONS = ["10%", "30%", "50%", "70%", "90%"];

/**
 * 오른쪽 한지 노트. 책등(오른쪽)을 실로 묶은 모양입니다.
 * 쪽을 넘기면 한 장이 책등을 축으로 돌며 흐려지고, 뒤로 가면 반대로 책등에서 펼쳐져 내려앉습니다.
 */
export default function PassportNote({ passport, pageIndex, onPageChange }: PassportNoteProps) {
  // 지금 펼쳐 둔 쪽과 넘어가는 중인 쪽. pageIndex가 바뀌면 그리는 중에 비교해 넘김을 시작합니다.
  const [shownIndex, setShownIndex] = useState(pageIndex);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [lastPageIndex, setLastPageIndex] = useState(pageIndex);
  const leafRef = useRef<HTMLDivElement>(null);

  if (pageIndex !== lastPageIndex) {
    setLastPageIndex(pageIndex);
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setShownIndex(pageIndex);
      setFlip(null);
    } else {
      const from = flip ? flip.to : shownIndex;
      setFlip({ from, to: pageIndex, direction: pageIndex > from ? "next" : "prev" });
      setShownIndex(pageIndex);
    }
  }

  // 넘어가는 쪽 움직이기 (끝나면 넘기는 장을 치움)
  useEffect(() => {
    const leaf = leafRef.current;
    if (!flip || !leaf) return;

    const away = [
      { transform: "rotateY(0deg)", opacity: 1 },
      { opacity: 1, offset: 0.15 },
      { transform: "rotateY(88deg)", opacity: 0, offset: 0.72 },
      { transform: "rotateY(88deg)", opacity: 0 },
    ];
    // 뒤로 갈 때는 같은 움직임을 거꾸로 재생합니다.
    const animation = leaf.animate(away, {
      duration: FLIP_DURATION_MS,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "forwards",
      direction: flip.direction === "next" ? "normal" : "reverse",
    });
    animation.onfinish = () => setFlip(null);

    return () => animation.cancel();
  }, [flip]);

  const counts = countStampsByRegion(passport);
  const firstStamp = passport.stamps[0];

  const renderPage = (index: number) => {
    const region: PassportRegionGroup | null = passportPages[index] ?? null;
    const info = passportRegions.find((item) => item.id === region);

    return (
      <PassportNotePage
        englishName={info?.englishName ?? "PASSPORT"}
        title={info?.label ?? "사찰 패스포트"}
        hanja={info?.hanja ?? ""}
        description={
          info?.description ??
          (firstStamp
            ? `첫 스탬프 ${formatStampDate(firstStamp.issuedAt)}`
            : "첫 스탬프를 모아 보세요")
        }
        collectedCount={region ? counts[region] : passport.stamps.length}
        items={getNoteItems(passport, region)}
      />
    );
  };

  // 앞으로 넘길 때: 아래에는 새 쪽, 넘어가는 장은 지난 쪽 / 뒤로 갈 때: 아래는 지난 쪽, 펼쳐지는 장은 새 쪽
  const underIndex = flip ? (flip.direction === "next" ? flip.to : flip.from) : shownIndex;
  const leafIndex = flip ? (flip.direction === "next" ? flip.from : flip.to) : null;
  const pageTitle = (index: number) =>
    index === 0 ? "패스포트 첫 장" : getRegionLabel(passportPages[index] ?? "capital");

  return (
    <section
      aria-label="스탬프 노트"
      className="flex flex-col gap-6 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid xl:grid-rows-subgrid"
    >
      {/* 노트 (넓은 화면에서는 지도 종이와 같은 높이) */}
      <div className="relative flex aspect-[500/620] flex-col xl:aspect-auto xl:h-full">
        {/* 쌓인 쪽 (묶이지 않은 왼쪽·아래 가장자리) */}
        <div
          aria-hidden="true"
          className="absolute -bottom-1.5 -left-1.5 top-1 right-0 bg-[#e7e3da] shadow-[0_1px_2px_rgba(70,55,40,0.12),0_6px_16px_rgba(70,55,40,0.08)]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-1 -left-1 top-0.5 right-0 bg-[#eeebe4]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-0.5 -left-0.5 top-px right-0 bg-[#f5f3ee]"
        />

        <div className="relative flex min-h-0 flex-1">
          {/* 쪽 */}
          <div className="relative min-w-0 flex-1">
            <div className="absolute inset-0">{renderPage(underIndex)}</div>
            {leafIndex !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 [perspective:2400px] [perspective-origin:100%_50%]"
              >
                <div ref={leafRef} className="absolute inset-0 origin-right">
                  {renderPage(leafIndex)}
                  <span className="absolute inset-0 bg-linear-to-l from-[rgba(60,45,30,0.04)] to-[rgba(60,45,30,0.12)]" />
                </div>
              </div>
            )}
          </div>

          {/* 책등: 실 구멍 5개와 실 */}
          <div
            aria-hidden="true"
            className="relative w-9 shrink-0 bg-[#f3f0e9] shadow-[inset_1px_0_0_rgba(110,90,60,0.18),inset_3px_0_6px_rgba(110,90,60,0.08)]"
          >
            <span className="absolute top-0 bottom-0 left-3 w-[2px] bg-[#c98a80]" />
            {STITCH_POSITIONS.map((top) => (
              <span key={top} className="absolute right-0 left-3" style={{ top }}>
                <span className="absolute top-0 right-0 left-0 h-[2px] -translate-y-1/2 bg-[#c98a80]" />
                <span className="absolute top-0 left-px size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9a8c74]" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {pageTitle(pageIndex)} 쪽
      </p>

      {/* 쪽 넘기기: 노트 아래 바탕 위에 (디자인 v8) */}
      <nav
        aria-label="노트 쪽 넘기기"
        className="flex items-center justify-between border-t border-[rgba(90,75,60,0.18)] pt-3.5"
      >
        <button
          type="button"
          onClick={() => onPageChange(pageIndex - 1)}
          disabled={pageIndex === 0}
          className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink hover:bg-[rgba(60,50,40,0.06)] disabled:cursor-default disabled:text-[#b8b0a4] disabled:hover:bg-transparent"
        >
          <span aria-hidden="true">←</span> 이전
        </button>
        <label className="flex items-center gap-2 text-[13px] text-ink-control">
          <span className="sr-only">쪽 고르기</span>
          <span aria-hidden="true" className="font-(family-name:--font-passport-number) italic">
            Page
          </span>
          <select
            value={pageIndex}
            onChange={(event) => onPageChange(Number(event.target.value))}
            className="h-9 cursor-pointer bg-transparent text-[13px] text-ink"
          >
            {passportPages.map((_, index) => (
              <option key={index} value={index}>
                {index + 1} / {passportPages.length} · {pageTitle(index)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => onPageChange(pageIndex + 1)}
          disabled={pageIndex === passportPages.length - 1}
          className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink hover:bg-[rgba(60,50,40,0.06)] disabled:cursor-default disabled:text-[#b8b0a4] disabled:hover:bg-transparent"
        >
          다음 <span aria-hidden="true">→</span>
        </button>
      </nav>
    </section>
  );
}
