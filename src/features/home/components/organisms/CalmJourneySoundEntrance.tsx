"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./CalmJourney.module.css";

/**
 * 장면을 세는 기준선: 화면 아래 28%를 뺀 높이(위에서 72% 지점).
 * 화면 맨 아래에 살짝 걸쳤을 때가 아니라, 눈이 가는 화면 가운데 아래쪽까지 올라왔을 때 나타나게 합니다.
 */
const triggerLine = "-28%";

/** 두 번째 장면부터: 장면이 기준선 위로 25% 올라왔을 때 나타남 */
const otherSceneThreshold = 0.25;

/**
 * 고요 장면 등장: 장면이 정해진 만큼 보이면 한 번만 떠오르고, 그 뒤로는 계속 보입니다.
 * - 시작한 애니메이션은 스크롤 방향이 바뀌어도 끊지 않습니다. (트랙패드 되튕김에 그림이 튀지 않게)
 * - 스크롤마다 위치를 재지 않고 IntersectionObserver로 한 번만 알림을 받습니다.
 * - 이미 지나친 장면(새로고침·바로가기로 아래에서 시작)도 보이게, 감지 범위를 화면 위쪽으로 넓힙니다.
 *   (그 장면의 애니메이션은 화면 밖에서 재생되므로 보이지 않습니다.)
 */
export function CalmJourneyEntrances({
  children,
  firstSceneThreshold,
}: {
  children: ReactNode;
  firstSceneThreshold: number;
}) {
  const momentsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moments = momentsRef.current;
    if (!moments) return;

    const scenes = Array.from(moments.children);

    const observers = scenes.map((scene, index) => {
      const threshold = index === 0 ? firstSceneThreshold : otherSceneThreshold;
      scene.setAttribute("data-experience-pending", "");
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting || entry.intersectionRatio < threshold) return;
          scene.removeAttribute("data-experience-pending");
          scene.setAttribute("data-experience-animate", "");
          observer.disconnect();
        },
        // 위쪽은 크게 넓혀 화면 위로 지나친 장면도 보인 것으로 치고, 아래쪽은 기준선까지 줄입니다.
        { rootMargin: `100000px 0px ${triggerLine} 0px`, threshold },
      );
      observer.observe(scene);
      return observer;
    });

    return () => observers.forEach((observer) => observer.disconnect());
  }, [firstSceneThreshold]);

  return (
    <div ref={momentsRef} className={styles.experienceMoments}>
      {children}
    </div>
  );
}
