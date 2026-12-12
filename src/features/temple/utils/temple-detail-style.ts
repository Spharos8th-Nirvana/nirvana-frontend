/*
 * 사찰 상세 화면에서 함께 쓰는 Tailwind 클래스 묶음.
 * 누르는 것은 모두 누를 때 살짝 작아지고(0.97), 동작 줄이기 설정이면 움직이지 않습니다.
 */

/** 빠르게 시작해 부드럽게 멈추는 곡선 */
export const EASE_OUT = "ease-[cubic-bezier(0.23,1,0.32,1)]";

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const PRESSABLE = `touch-manipulation transition-[color,background-color,border-color,transform] duration-150 ${EASE_OUT} active:scale-[0.97] ${FOCUS_RING} motion-reduce:transition-none motion-reduce:active:scale-100`;

/** 구역 제목 (팀 제목 글꼴). 홈 구역 제목과 같은 크기입니다. */
export const SECTION_TITLE =
  "font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl";

/**
 * 구역 제목 아래 설명 (팀 설명 글꼴). 홈 구역 설명과 같은 크기입니다.
 * 체험 구역의 초록 배경(#eaefe4)에서도 글자 대비 4.5:1을 넘도록 text-muted보다 한 단계 진한 색을 씁니다.
 */
export const SECTION_DESCRIPTION =
  "font-section-description text-xs leading-6 text-ink-nav sm:text-sm";
