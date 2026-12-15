"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

type PageHeroBackgroundProps = {
  image: string;
};

/*
 * 페이지 hero 배경 사진 (시차 스크롤)
 * - 페이지를 내리면 사진이 글자보다 천천히 올라가 깊이감을 줍니다.
 * - 사진 층을 위아래로 10%씩 크게 두어, 움직여도 hero 안에 빈 곳이 보이지 않습니다.
 * - transform 만 바꾸므로 레이아웃을 다시 계산하지 않습니다.
 * - 움직임 줄이기 설정을 켠 사용자에게는 사진을 고정해서 보여 줍니다.
 * - 원본 사진 대신 화면 너비에 맞게 줄인 사진을 받고, 첫 화면에 바로 보이는 사진이라 먼저 불러옵니다.
 */
export default function PageHeroBackground({ image }: PageHeroBackgroundProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // hero 윗변이 화면 위에 닿을 때 0, hero 가 화면 위로 다 지나가면 1
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "25%"]);

  return (
    <div ref={frameRef} aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
        style={{ y }}
      >
        <Image src={image} alt="" fill preload sizes="100vw" className="object-cover" />
      </motion.div>
    </div>
  );
}
