"use client";

import { useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";

/*
 * 가로로 넘기는 줄을 마우스로 끌어서 넘기게 합니다.
 * - 손가락(터치)·트랙패드는 브라우저 기본 가로 스크롤에 맡깁니다.
 * - 5px 넘게 움직였을 때부터 "끌기"로 봅니다. 그 전에 떼면 보통 클릭이라 링크가 그대로 열립니다.
 * - 끌고 난 뒤의 클릭은 막아서, 끌다가 링크가 열리지 않게 합니다.
 * - snap: 놓을 때 휙 밀었으면 민 방향으로 한 칸, 천천히 끌었으면 가까운 칸에 멈춥니다.
 */

/** 이 속도(px/ms)보다 빠르게 놓으면 "휙 민 것"으로 봅니다. */
const FLING_VELOCITY = 0.3;
/** 이만큼(px) 움직여야 끌기로 봅니다. */
const DRAG_THRESHOLD = 5;

type DragState = {
  startX: number;
  startLeft: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 첫 칸 너비 + 칸 사이 간격 = 한 칸 넘길 거리 */
export function getStepWidth(list: HTMLElement) {
  const first = list.querySelector("li");
  if (!first) return 0;
  return first.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap || "0");
}

export function useDragScroll(
  listRef: RefObject<HTMLElement | null>,
  {
    snap = false,
    onDragStart,
    onDragEnd,
  }: { snap?: boolean; onDragStart?: () => void; onDragEnd?: () => void } = {},
) {
  const dragRef = useRef<DragState | null>(null);
  const suppressClick = useRef(false);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !listRef.current) return;
    suppressClick.current = false;
    dragRef.current = {
      startX: event.clientX,
      startLeft: listRef.current.scrollLeft,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const list = listRef.current;
    if (!drag || !list) return;
    const distance = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      drag.moved = true;
      list.setPointerCapture(event.pointerId);
      list.style.scrollSnapType = "none"; // 끄는 동안은 손을 그대로 따라오게
      onDragStart?.();
    }
    list.scrollLeft = drag.startLeft - distance;
    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const list = listRef.current;
    dragRef.current = null;
    if (!drag?.moved || !list) return;
    suppressClick.current = true;
    if (list.hasPointerCapture(event.pointerId)) list.releasePointerCapture(event.pointerId);

    if (snap) {
      const step = getStepWidth(list);
      // 끌다가 잠깐 멈춘 뒤(0.1초 이상) 놓았다면 던진 게 아니므로 속도를 0으로 봅니다.
      const velocity = event.timeStamp - drag.lastTime > 100 ? 0 : drag.velocity;
      const lastIndex = step > 0 ? Math.round((list.scrollWidth - list.clientWidth) / step) : 0;
      const startIndex = step > 0 ? Math.round(drag.startLeft / step) : 0;
      const nearestIndex = step > 0 ? Math.round(list.scrollLeft / step) : 0;
      const index =
        Math.abs(velocity) > FLING_VELOCITY ? startIndex - Math.sign(velocity) : nearestIndex;
      list.scrollTo({
        left: Math.min(Math.max(index, 0), lastIndex) * step,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      window.setTimeout(() => {
        list.style.scrollSnapType = "";
      }, 400);
    } else {
      list.style.scrollSnapType = "";
    }
    onDragEnd?.();
  };

  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
    onClickCapture,
  };
}
