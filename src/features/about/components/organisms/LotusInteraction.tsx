"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./LotusInteraction.module.css";

export function LotusInteraction({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const artworkRef = useRef<HTMLDivElement>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const artwork = artworkRef.current;
    const leaf = leafRef.current;
    const ripple = rippleRef.current;
    const hero = artwork?.parentElement;
    if (!artwork || !leaf || !hero || !ripple) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let drag:
      { pointerId: number; x: number; y: number; width: number; height: number } | undefined;
    let lingeringRipple: Animation | undefined;

    const move = (x: number, y: number, limit: number) => {
      const clamp = (value: number) => Math.max(-limit, Math.min(limit, value));
      // 부모 CSS 변수 대신 연잎 요소의 transform에 바로 넣어 하위 스타일 재계산을 막아요.
      leaf.style.transform = `translate(${clamp(x)}px, ${clamp(y)}px) rotate(${clamp(x) / 8}deg)`;
    };

    const reset = () => {
      leaf.style.removeProperty("transform");
      leaf.style.removeProperty("filter");
    };

    const clearRipple = () => {
      lingeringRipple?.cancel();
      lingeringRipple = undefined;
      ripple.style.removeProperty("translate");
      ripple.style.removeProperty("scale");
    };

    const release = (linger = false) => {
      if (!drag) return;
      const style = getComputedStyle(ripple);
      const opacity = Number(style.opacity);
      const transform = style.transform;
      const { pointerId } = drag;
      drag = undefined;
      delete artwork.dataset.dragging;
      if (artwork.hasPointerCapture(pointerId)) artwork.releasePointerCapture(pointerId);
      reset();

      if (linger && opacity > 0) {
        lingeringRipple = ripple.animate(
          [
            { opacity, transform },
            { opacity: 0, transform: `${transform} scale(1.2)` },
          ],
          { duration: 620, easing: "cubic-bezier(0.2, 0.65, 0.35, 1)" },
        );
        lingeringRipple.onfinish = clearRipple;
      } else {
        clearRipple();
      }
    };

    const onMove = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      if (drag) {
        if (event.pointerId === drag.pointerId) {
          const deltaX = event.clientX - drag.x;
          const deltaY = event.clientY - drag.y;
          const wash = Math.max(-1, Math.min(1, deltaX / 110));
          const vertical = Math.max(-1, Math.min(1, deltaY / 110));
          const distance = Math.min(1, Math.hypot(wash, vertical));
          move(deltaX * 0.55, deltaY * 0.55, 52);
          leaf.style.filter = `hue-rotate(${wash * 10}deg) saturate(${1 + Math.abs(wash) * 0.1})`;
          // 물결은 레이아웃 속성 대신 translate·scale로만 움직여요.
          ripple.style.translate = `calc(-50% + ${wash * 0.08 * drag.width}px) ${vertical * 0.03 * drag.height}px`;
          ripple.style.scale = `${1 + (distance * 12) / 34}`;
        }
      } else if (event.pointerType === "mouse") {
        const bounds = hero.getBoundingClientRect();
        move(
          ((event.clientX - bounds.left) / bounds.width - 0.5) * 34,
          ((event.clientY - bounds.top) / bounds.height - 0.5) * 24,
          17,
        );
      }
    };

    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || reducedMotion.matches) return;
      clearRipple();
      const bounds = artwork.getBoundingClientRect();
      drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        width: bounds.width,
        height: bounds.height,
      };
      artwork.dataset.dragging = "true";
      artwork.setPointerCapture(event.pointerId);
    };

    const onRelease = (event: PointerEvent) => {
      if (event.pointerId === drag?.pointerId) release(event.type === "pointerup");
    };

    const onLeave = () => {
      if (!drag) reset();
    };

    const onPreferenceChange = () => {
      if (!reducedMotion.matches) return;
      release();
      reset();
      clearRipple();
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    artwork.addEventListener("pointerdown", onDown);
    artwork.addEventListener("pointerup", onRelease);
    artwork.addEventListener("pointercancel", onRelease);
    artwork.addEventListener("lostpointercapture", onRelease);
    reducedMotion.addEventListener("change", onPreferenceChange);

    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      artwork.removeEventListener("pointerdown", onDown);
      artwork.removeEventListener("pointerup", onRelease);
      artwork.removeEventListener("pointercancel", onRelease);
      artwork.removeEventListener("lostpointercapture", onRelease);
      reducedMotion.removeEventListener("change", onPreferenceChange);
      release();
      clearRipple();
    };
  }, []);

  return (
    <div className={`${className} ${styles.interaction}`} ref={artworkRef}>
      <div className={styles.artwork} ref={leafRef}>
        {children}
      </div>
      <span aria-hidden="true" className={styles.ripple} ref={rippleRef} />
    </div>
  );
}
