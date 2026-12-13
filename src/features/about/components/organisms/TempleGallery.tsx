"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./TempleGallery.module.css";

const scenes = [
  {
    src: "/images/about/about3.jpg",
    alt: "단풍 든 산자락 아래 석탑이 서 있는 사찰 마당",
  },
  {
    src: "/images/about/about1.jpg",
    alt: "단청을 입힌 기와지붕 일주문과 그 너머로 이어진 길",
  },
  {
    src: "/images/about/about4.webp",
    alt: "템플스테이 참가자들이 스님과 마루에 둘러앉아 차를 나누는 모습",
  },
  {
    src: "/images/about/about2.webp",
    alt: "밀짚모자를 쓴 템플스테이 참가자들이 사찰 마당에서 설명을 듣는 모습",
  },
];

const interval = 5200;

/** 테두리가 일렁이는 블롭 하나 안에서 사찰 사진이 디졸브로 바뀌어요. */
export function TempleGallery({ className }: { className: string }) {
  const [active, setActive] = useState(0);
  const blobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActive((index) => (index + 1) % scenes.length);
      }
    }, interval);
    return () => window.clearInterval(timer);
  }, []);

  // 블롭 테두리 일렁임은 다시 그리기가 많아서 화면에 보일 때만 돌려요.
  useEffect(() => {
    const blob = blobRef.current;
    if (!blob) return;
    const observer = new IntersectionObserver(([entry]) => {
      blob.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(blob);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className}>
      <div className={styles.blob} ref={blobRef} role="group" aria-label="사찰 풍경">
        {scenes.map((scene, index) => (
          <div className={styles.photo} data-active={index === active} key={scene.src}>
            <Image src={scene.src} alt={scene.alt} fill sizes="(max-width: 760px) 90vw, 40vw" />
          </div>
        ))}
      </div>
    </div>
  );
}
