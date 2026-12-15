"use client";

import { useRef, type DragEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";

/** 이만큼(px) 넘게 움직여야 끌기로 봅니다. 그보다 작으면 그냥 누른 것(클릭)입니다. */
const DRAG_THRESHOLD = 5;

/**
 * 옆으로 밀어 보는 가로 목록을 마우스로도 끌어 옮길 수 있게 합니다.
 * 손가락 터치는 브라우저가 원래 밀어 주므로 마우스일 때만 동작합니다.
 * 조금이라도 끌었으면 손을 뗄 때 그 자리의 버튼·링크가 눌리지 않게 막습니다.
 * 목록이 화면 안에 다 들어와 밀 필요가 없으면 아무것도 하지 않습니다.
 *
 * 사용: const listRef = useRef<HTMLUListElement>(null);
 *       const dragHandlers = useDragScroll(listRef);
 *       <ul ref={listRef} {...dragHandlers}>
 */
export function useDragScroll<T extends HTMLElement>(ref: RefObject<T | null>) {
  const state = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });

  const onPointerDown = (event: PointerEvent<T>) => {
    const element = ref.current;
    if (event.pointerType !== "mouse" || event.button !== 0 || !element) return;
    if (element.scrollWidth <= element.clientWidth) return;
    state.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScroll: element.scrollLeft,
    };
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    const element = ref.current;
    const current = state.current;
    if (!current.active || !element) return;
    const distance = event.clientX - current.startX;
    if (!current.moved && Math.abs(distance) < DRAG_THRESHOLD) return;
    if (!current.moved) {
      current.moved = true;
      element.setPointerCapture(event.pointerId);
    }
    element.scrollLeft = current.startScroll - distance;
  };

  const endDrag = (event: PointerEvent<T>) => {
    if (!state.current.active) return;
    state.current.active = false;
    if (ref.current?.hasPointerCapture(event.pointerId)) {
      ref.current.releasePointerCapture(event.pointerId);
    }
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (!state.current.moved) return;
    state.current.moved = false;
    event.preventDefault();
    event.stopPropagation();
  };

  // 링크·이미지를 끌면 브라우저가 따로 끌어 가려 해서 막습니다.
  const onDragStart = (event: DragEvent<T>) => event.preventDefault();

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onClickCapture,
    onDragStart,
  };
}
