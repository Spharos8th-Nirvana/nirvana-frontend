"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import CarouselButton from "@/features/temple/components/atoms/CarouselButton";
import { ChevronIcon, PauseIcon, PlayIcon } from "@/features/temple/components/atoms/TempleIcons";
import {
  getStepWidth,
  prefersReducedMotion,
  useDragScroll,
} from "@/features/temple/hooks/useDragScroll";

/*
 * 풍경 사진: 사진 수에 따라 배치가 바뀝니다. 0장 = 없음, 1장 = 넓은 사진, 2장 = 큰·작은 엇갈림,
 * 3장 이상 = 천천히 저절로 흘러가는 줄.
 */

type Scene = { src: string; alt: string };

export default function TempleSceneGallery({ scenes }: { scenes: Scene[] }) {
  if (scenes.length === 0) return null;

  // 1장: 넓은 사진 한 장
  if (scenes.length === 1) {
    const [scene] = scenes;
    return (
      <div className="relative mx-auto mt-16 aspect-[4/3] max-w-6xl overflow-hidden rounded-2xl bg-subtle sm:aspect-[16/9] md:mt-20 lg:aspect-[21/9]">
        <Image
          src={scene.src}
          alt={scene.alt}
          fill
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="object-cover"
        />
      </div>
    );
  }

  // 2장: 큰 사진 + 조금 내려앉은 작은 사진
  if (scenes.length === 2) {
    return (
      <div className="mx-auto mt-16 grid max-w-6xl gap-4 md:mt-20 md:grid-cols-[1.4fr_1fr] md:gap-6">
        {scenes.map((scene, index) => (
          <div
            key={scene.src}
            className={`relative overflow-hidden rounded-2xl bg-subtle ${
              index === 0 ? "aspect-[4/3]" : "aspect-[4/3] md:mt-16 md:aspect-[4/5]"
            }`}
          >
            <Image
              src={scene.src}
              alt={scene.alt}
              fill
              sizes={
                index === 0 ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"
              }
              className="object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  return <SceneCarousel scenes={scenes} />;
}

/** 1초에 30px 정도로 천천히 흘러갑니다. (px/ms) */
const AUTO_SPEED = 0.03;
/** 사용자가 손댄 뒤 이만큼(ms) 지나면 다시 흘러갑니다. */
const RESUME_DELAY = 2500;

/*
 * 3장 이상: 사진 줄이 오른쪽에서 왼쪽으로 천천히 저절로 흘러갑니다.
 * - 같은 사진을 한 벌 더 이어 붙여, 끝에 닿으면 티 나지 않게 처음으로 돌아갑니다. (덧붙인 사진은 읽기·초점 대상에서 뺍니다)
 * - 마우스를 올려도 계속 흘러갑니다. 끌거나 밀고 있을 때, 키보드로 들어왔을 때만 멈추고 손을 떼면 잠시 뒤 다시 흘러갑니다.
 * - 마우스로 눌러 생긴 초점·위아래 휠 스크롤로는 멈추지 않습니다.
 * - 화면 밖에 있거나 다른 탭을 보고 있으면 멈춥니다.
 * - 멈춤 버튼으로 계속 멈춰 둘 수 있습니다. 동작 줄이기 설정이면 저절로 흐르지 않고 버튼으로만 넘깁니다.
 */
function SceneCarousel({ scenes }: { scenes: Scene[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const holdRef = useRef({ focus: false, pointer: false, until: 0 });
  const [paused, setPaused] = useState(false);
  // 동작 줄이기 설정은 화면이 뜬 뒤(effect 안)에서 확인합니다. 서버와 첫 화면이 같아야 하기 때문입니다.
  const autoplay = !paused;

  const holdFor = (ms: number) => {
    holdRef.current.until = performance.now() + ms;
  };

  const drag = useDragScroll(listRef, {
    onDragEnd: () => holdFor(RESUME_DELAY),
  });

  useEffect(() => {
    const list = listRef.current;
    if (!autoplay || !list || prefersReducedMotion()) return;

    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    observer.observe(list);

    let frame = 0;
    let last = performance.now();
    let position = list.scrollLeft;
    let lastSet = list.scrollLeft;

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 64);
      last = now;
      // 사용자가 밀어서 위치가 바뀌었으면 그 자리부터 이어 갑니다.
      if (Math.abs(list.scrollLeft - lastSet) > 1) position = list.scrollLeft;

      const hold = holdRef.current;
      const held = hold.focus || hold.pointer || now < hold.until || !onScreen || document.hidden;
      if (held) {
        position = list.scrollLeft;
      } else {
        position += AUTO_SPEED * elapsed;
        const loop = loopWidth(list, scenes.length);
        if (loop > 0 && position >= loop) position -= loop;
        list.scrollLeft = position;
      }
      lastSet = list.scrollLeft;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [autoplay, scenes.length]);

  const moveBy = (direction: -1 | 1) => {
    const list = listRef.current;
    if (!list) return;
    const loop = loopWidth(list, scenes.length);
    const step = getStepWidth(list);
    // 끝이나 처음에 닿기 전에, 똑같이 생긴 다른 벌의 같은 자리로 순간 이동해 둡니다.
    if (loop > 0 && direction === 1 && list.scrollLeft >= loop) list.scrollLeft -= loop;
    if (loop > 0 && direction === -1 && list.scrollLeft < step) list.scrollLeft += loop;
    holdFor(RESUME_DELAY);
    list.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const setHold = (key: "focus" | "pointer", value: boolean) => {
    holdRef.current[key] = value;
    if (!value) holdFor(RESUME_DELAY);
  };

  return (
    <div className="mt-16 md:mt-20">
      <ul
        ref={listRef}
        aria-label={`풍경 사진 ${scenes.length}장`}
        tabIndex={0}
        {...drag}
        onPointerDown={(event) => {
          setHold("pointer", true);
          drag.onPointerDown(event);
        }}
        onPointerUp={(event) => {
          setHold("pointer", false);
          drag.onPointerUp(event);
        }}
        onPointerCancel={(event) => {
          setHold("pointer", false);
          drag.onPointerCancel(event);
        }}
        onFocus={(event) => {
          // 키보드(Tab)로 들어온 초점만 멈춥니다.
          if (event.target === event.currentTarget && event.currentTarget.matches(":focus-visible"))
            setHold("focus", true);
        }}
        onBlur={() => {
          if (holdRef.current.focus) setHold("focus", false);
        }}
        onWheel={(event) => {
          // 트랙패드로 옆으로 밀 때만 잠시 멈춥니다. (페이지 위아래 스크롤은 그대로 흘러감)
          if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) holdFor(RESUME_DELAY);
        }}
        className="-mx-4 flex gap-4 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:-mx-8 md:gap-6 md:px-8 [@media(hover:hover)_and_(pointer:fine)]:cursor-grab [@media(hover:hover)_and_(pointer:fine)]:active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {[...scenes, ...scenes].map((scene, index) => {
          const copy = index >= scenes.length;
          return (
            <li
              key={`${copy ? "copy" : "scene"}-${scene.src}`}
              aria-hidden={copy || undefined}
              inert={copy || undefined}
              className="relative aspect-[4/3] w-[84%] shrink-0 overflow-hidden rounded-2xl bg-subtle select-none sm:w-[60%] lg:w-[44%]"
            >
              <Image
                src={scene.src}
                alt={copy ? "" : scene.alt}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 44vw, (min-width: 640px) 60vw, 84vw"
                className="pointer-events-none object-cover"
                loading={index < 2 ? "eager" : "lazy"}
              />
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex justify-end gap-2">
        <CarouselButton
          className="motion-reduce:hidden"
          label={paused ? "사진 자동 넘김 켜기" : "사진 자동 넘김 멈추기"}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </CarouselButton>
        <CarouselButton label="이전 사진" onClick={() => moveBy(-1)}>
          <ChevronIcon direction="left" />
        </CarouselButton>
        <CarouselButton label="다음 사진" onClick={() => moveBy(1)}>
          <ChevronIcon direction="right" />
        </CarouselButton>
      </div>
    </div>
  );
}

/** 사진 한 벌의 길이 = 덧붙인 첫 사진이 원래 첫 사진에서 떨어진 거리 */
function loopWidth(list: HTMLElement, count: number) {
  const items = list.querySelectorAll("li");
  const first = items[0];
  const copy = items[count];
  return first && copy ? copy.offsetLeft - first.offsetLeft : 0;
}
