"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import styles from "./TempleGallery.module.css";

const scenes = [
  {
    src: "/images/about/about3.jpg",
    altKey: "autumnCourtyard",
  },
  {
    src: "/images/about/about1.jpg",
    altKey: "gate",
  },
  {
    src: "/images/about/about4.webp",
    altKey: "teaTime",
  },
  {
    src: "/images/about/about2.webp",
    altKey: "guidedTour",
  },
] as const;

const interval = 5200;

/** 테두리가 일렁이는 블롭 하나 안에서 사찰 사진이 디졸브로 바뀌어요. */
export function TempleGallery({ className }: { className: string }) {
  const t = useTranslations("About.gallery");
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
      <div className={styles.blob} ref={blobRef} role="group" aria-label={t("label")}>
        {scenes.map((scene, index) => (
          <div className={styles.photo} data-active={index === active} key={scene.src}>
            <Image
              src={scene.src}
              alt={t(scene.altKey)}
              fill
              sizes="(max-width: 760px) 90vw, 40vw"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
