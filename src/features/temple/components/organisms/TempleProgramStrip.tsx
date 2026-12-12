"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import CarouselButton from "@/features/temple/components/atoms/CarouselButton";
import { ChevronIcon } from "@/features/temple/components/atoms/TempleIcons";
import {
  getStepWidth,
  prefersReducedMotion,
  useDragScroll,
} from "@/features/temple/hooks/useDragScroll";
import type { TempleProgramTile } from "@/features/temple/types/temple-detail";

/*
 * 체험 타일 줄.
 * - 사진 위에 분류·이름·기간·가격을 얹은 카드(홈 추천 이벤트 카드와 같은 느낌)입니다.
 * - 분류·기간 칩은 프로그램 상세 상단 칩과 같은 모양(라임 바탕 알약)입니다.
 * - 넓은 화면은 3장, 태블릿은 2장 남짓, 모바일은 1장 남짓이 보이고 나머지는 옆으로 넘깁니다.
 * - 한 줄에 다 들어가면 가운데 정렬합니다. (넘칠 때는 왼쪽부터 시작해 잘리는 곳이 없게)
 * - 손가락·트랙패드는 밀어서, 마우스는 끌어서, 키보드·마우스는 아래 이전/다음 버튼으로 넘깁니다.
 * - 넘칠 때만 진행 막대와 버튼을 보여 줍니다.
 */
export default function TempleProgramStrip({ programs }: { programs: TempleProgramTile[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [scroll, setScroll] = useState({
    overflow: false,
    atStart: true,
    atEnd: false,
    start: 0,
    size: 1,
  });
  const drag = useDragScroll(listRef, { snap: true });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const max = list.scrollWidth - list.clientWidth;
    setScroll({
      overflow: max > 4,
      atStart: list.scrollLeft <= 4,
      atEnd: list.scrollLeft >= max - 4,
      start: list.scrollWidth > 0 ? list.scrollLeft / list.scrollWidth : 0,
      size: list.scrollWidth > 0 ? list.clientWidth / list.scrollWidth : 1,
    });
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  const moveBy = (direction: -1 | 1) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({
      left: direction * getStepWidth(list),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <div className="mx-auto mt-10 max-w-6xl md:mt-12">
      <ul
        ref={listRef}
        onScroll={measure}
        aria-label={`체험 ${programs.length}개`}
        {...drag}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 [scrollbar-width:none] md:-mx-8 md:gap-6 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0 [@media(hover:hover)_and_(pointer:fine)]:cursor-grab [@media(hover:hover)_and_(pointer:fine)]:active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {programs.map((program) => (
          <li
            key={program.id}
            className="w-[78%] max-w-[22rem] shrink-0 snap-start select-none first:ms-auto last:me-auto sm:w-[calc((100%-1rem)/2.2)] md:w-[calc((100%-1.5rem)/2.2)] lg:w-[calc((100%-3rem)/3)] lg:max-w-none"
          >
            <Link
              href={`/programs/${encodeURIComponent(program.id)}`}
              draggable={false}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <Image
                src={program.image}
                alt=""
                fill
                draggable={false}
                sizes="(min-width: 1024px) 368px, (min-width: 640px) 45vw, 78vw"
                className="pointer-events-none object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span className="inline-flex max-w-full rounded-full bg-action px-3 py-1 text-xs font-bold text-primary">
                  <span className="truncate">
                    {program.category} · {program.stay}
                  </span>
                </span>
                <p className="mt-3 text-lg leading-snug font-semibold text-white underline-offset-4 group-hover:underline">
                  {program.name}
                </p>
                <p className="mt-2 text-xs text-white/80">{program.price}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {scroll.overflow ? (
        <div className="mt-8 flex items-center justify-center gap-4">
          <CarouselButton label="이전 체험" disabled={scroll.atStart} onClick={() => moveBy(-1)}>
            <ChevronIcon direction="left" />
          </CarouselButton>
          <div
            aria-hidden="true"
            className="relative h-0.5 w-32 overflow-hidden rounded-full bg-primary/10 sm:w-48"
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-primary/60"
              style={{
                width: `${scroll.size * 100}%`,
                transform: `translateX(${(scroll.start / scroll.size) * 100}%)`,
              }}
            />
          </div>
          <CarouselButton label="다음 체험" disabled={scroll.atEnd} onClick={() => moveBy(1)}>
            <ChevronIcon direction="right" />
          </CarouselButton>
        </div>
      ) : null}
    </div>
  );
}
