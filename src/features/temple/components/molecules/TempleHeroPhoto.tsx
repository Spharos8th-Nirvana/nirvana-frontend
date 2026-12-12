"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";

/*
 * 첫 화면 대표 사진. 스크롤과 1:1로 이어져 있어 올리면 되돌아옵니다.
 * 처음 400px 스크롤 동안 두 가지가 함께 일어납니다.
 * 1. 틀 펼치기: 좌우 여백과 둥근 모서리가 사라지며 화면 끝까지 넓어집니다.
 *    펼쳐지는 정도(--open, 0→1)는 이 요소에만 걸고, 잘라내기는 clip-path로 합니다. (레이아웃을 다시 계산하지 않음)
 * 2. 패럴랙스: 틀보다 조금 긴 사진이 가운데 구도에서 시작해 스크롤보다 느리게 내려오며 윗부분을 드러냅니다.
 *    사진 크기는 그대로 두고 위치(transform)만 옮깁니다.
 * 부모는 좌우 여백이 px-4(모바일)·md:px-8이어야 합니다. (그만큼 밖으로 넓힘)
 * 동작 줄이기 설정이면 둘 다 하지 않습니다.
 */

const EXPAND_DISTANCE = 400; // 스크롤 px

export default function TempleHeroPhoto({ src, alt }: { src: string; alt: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollY } = useScroll();
  const open = useTransform(scrollY, [0, EXPAND_DISTANCE], [0, 1]);

  // 사진이 틀보다 긴 만큼(travel)의 절반을 움직입니다: 가운데 구도 → 사진 윗부분이 틀 위에 맞음
  const travel = useMotionValue(0);
  const mediaY = useTransform(() => {
    const progress = Math.min(Math.max(scrollY.get() / EXPAND_DISTANCE, 0), 1);
    return (travel.get() / 2) * progress;
  });

  useEffect(() => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const measure = () => travel.set(Math.max(media.offsetHeight - frame.offsetHeight, 0));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(media);
    return () => observer.disconnect();
  }, [travel]);

  const frameStyle: MotionStyle & Record<"--open", number | MotionValue<number>> = {
    "--open": reduceMotion ? 0 : open,
  };

  return (
    <motion.div
      ref={frameRef}
      style={frameStyle}
      className="relative -mx-4 mt-8 aspect-[4/3] overflow-hidden bg-subtle [--gutter:16px] [clip-path:inset(0_calc(var(--gutter)*(1-var(--open)))_round_calc(16px*(1-var(--open))))] sm:aspect-[16/10] md:-mx-8 md:mt-10 md:[--gutter:32px] lg:aspect-[21/9]"
    >
      {/* 사진 틀: 폭은 틀과 같고, 높이는 가로 사진 비율(폭의 57.5%)과 틀 높이의 1.5/1.35배 중 큰 쪽. 틀 가운데에 놓임 */}
      <div
        ref={mediaRef}
        className="absolute inset-x-0 top-1/2 h-[max(150%,57.5vw)] -translate-y-1/2 md:h-[max(135%,57.5vw)]"
      >
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={reduceMotion ? undefined : { y: mediaY }}
        >
          <Image src={src} alt={alt} fill preload sizes="100vw" className="object-cover" />
        </motion.div>
      </div>
    </motion.div>
  );
}
