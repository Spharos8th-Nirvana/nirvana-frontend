/**
 * 카드·사진에 마우스를 올렸을 때 사진이 살짝 커지는 효과 (서비스 공통).
 * - 원래 프로그램 상세 갤러리의 효과와 같습니다: 1.03배, 500ms, 기본 곡선(천천히 시작해 부드럽게 멈춤).
 * - 부모에 `group`, 사진을 감싼 칸에 `overflow-hidden`이 있어야 합니다.
 * - 마우스가 있는 기기에서만 동작해 휴대폰에서 hover가 남지 않습니다.
 * - 움직임 줄이기 설정에서는 커지지 않습니다.
 */
export const imageHoverZoomClassName =
  "transition-transform duration-500 [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:group-hover:scale-[1.03]";
