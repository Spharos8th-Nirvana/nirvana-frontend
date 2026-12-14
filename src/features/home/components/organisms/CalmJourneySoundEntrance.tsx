"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./CalmJourney.module.css";

const otherSceneThreshold = 0.12;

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
    let lastScrollY = Math.max(0, window.scrollY);
    let scrollingUp = false;

    const updateScenes = () => {
      const scrollY = Math.max(0, window.scrollY);
      if (scrollY !== lastScrollY) scrollingUp = scrollY < lastScrollY;
      lastScrollY = scrollY;

      const viewportHeight = window.innerHeight;
      const bounds = scenes.map((scene) => scene.getBoundingClientRect());

      moments.toggleAttribute("data-scrolling-up", scrollingUp);
      scenes.forEach((scene, index) => {
        const { top, bottom, height } = bounds[index];
        const exposedHeight = Math.min(bottom, viewportHeight) - Math.max(top, 0);
        const threshold = index === 0 ? firstSceneThreshold : otherSceneThreshold;
        const wasVisible = scene.hasAttribute("data-experience-visible");
        const visible =
          exposedHeight > 0 &&
          (scrollingUp ||
            wasVisible ||
            exposedHeight >= Math.min(height, viewportHeight) * threshold);

        if (!visible || scrollingUp) scene.removeAttribute("data-experience-animate");
        else if (!wasVisible) scene.setAttribute("data-experience-animate", "");
        scene.toggleAttribute("data-experience-visible", visible);
        scene.toggleAttribute("data-experience-pending", !visible);
      });
    };

    updateScenes();
    window.addEventListener("scroll", updateScenes, { passive: true });
    window.addEventListener("resize", updateScenes);
    return () => {
      window.removeEventListener("scroll", updateScenes);
      window.removeEventListener("resize", updateScenes);
    };
  }, [firstSceneThreshold]);

  return (
    <div ref={momentsRef} className={styles.experienceMoments}>
      {children}
    </div>
  );
}
