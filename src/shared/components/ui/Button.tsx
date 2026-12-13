import type { ButtonHTMLAttributes } from "react";

/**
 * 공용 버튼. 종류(variant)와 크기(size)만 골라 씁니다.
 *
 * - primary: 라임. 한 화면에서 가장 중요한 행동 하나(예약하기, 결제하기 등)
 * - secondary: 딥그린. 검색·저장 같은 보조 주요 행동
 * - outline: 흰 바탕 + 아주 연한 선(마우스 올리면 한 단계만 진해짐). 취소·수정·홈으로 같은 일반 행동
 * - outline-danger: outline + 빨간 글자. 삭제·탈퇴 확인창을 여는 버튼
 * - ghost: 바탕 없음. 더보기·닫기 같은 가벼운 행동
 * - ghost-danger: ghost + 빨간 글자. 글 상세의 작성자 메뉴 "삭제"
 * - danger: 빨강. 삭제·예약 취소를 실제로 실행하는 버튼
 *
 * 크기: sm 36px, md 42px(기본), lg 48px, icon 40px·iconSm 32px 정사각형
 * 버튼이 아닌 작은 조작: chipClassName(선택 칩), pageButtonClassName(페이지 번호), textButtonClassName(글자 버튼)
 *
 * 사용 예:
 *   <Button size="lg" onClick={handleNext} disabled={!canNext} className="mt-6 w-full">
 *     다음 단계 <span aria-hidden="true">→</span>
 *   </Button>
 *   <Link href="/" className={buttonClassName({ variant: "outline", size: "lg" })}>홈으로</Link>
 */
export type ButtonVariant =
  "primary" | "secondary" | "outline" | "outline-danger" | "ghost" | "ghost-danger" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "iconSm";

/**
 * 공통: 완전 둥근 모양, 글자 600, 160ms.
 * - 누르면 0.95배로 작아집니다.
 * - 마우스를 올리면(마우스가 있는 기기만) 색이 진해지고 살짝 뜹니다. ghost는 뜨지 않습니다.
 * - 움직임 줄이기 설정에서는 누름·뜨기 없이 색만 바뀝니다.
 * - not-disabled: 링크(<Link>)에도 hover·누름이 걸리도록 :enabled 대신 씁니다.
 */
const baseClassName =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,color,box-shadow,translate,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] not-disabled:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:not-disabled:active:scale-100 motion-reduce:not-disabled:hover:translate-y-0";

const liftClassName =
  "not-disabled:hover:-translate-y-[0.5px] not-disabled:hover:shadow-[0_3px_10px_rgba(23,63,53,0.1)]";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: `bg-action text-primary not-disabled:hover:bg-[#c6e070] ${liftClassName}`,
  secondary: `bg-primary text-white not-disabled:hover:bg-primary-hover ${liftClassName}`,
  outline: `border border-sage-05 bg-white text-ink not-disabled:hover:border-sage-01 ${liftClassName}`,
  "outline-danger": `border border-sage-05 bg-white text-error not-disabled:hover:border-sage-01 ${liftClassName}`,
  ghost: "bg-transparent text-ink not-disabled:hover:bg-subtle",
  "ghost-danger": "bg-transparent text-error not-disabled:hover:bg-error/5",
  danger: `bg-error text-white not-disabled:hover:bg-[#8a2119] ${liftClassName}`,
};

const sizeClassNames: Record<ButtonSize, string> = {
  sm: "min-h-9 px-4 text-[13px]",
  md: "min-h-[42px] px-5 text-sm",
  lg: "min-h-12 px-6 text-[15px]",
  icon: "h-10 w-10 shrink-0 p-0",
  iconSm: "h-8 w-8 shrink-0 p-0",
};

type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** 버튼 모양 class. 링크(<Link>)를 버튼처럼 보이게 할 때도 씁니다. */
export function buttonClassName({
  variant = "primary",
  size = "md",
  className = "",
}: ButtonStyleOptions = {}): string {
  return `${baseClassName} ${variantClassNames[variant]} ${sizeClassNames[size]} ${className}`.trim();
}

/** 예전 라임 주요 버튼 모양(primary, lg). 기존 사용처 호환용입니다. */
export const primaryButtonClassName = buttonClassName({ variant: "primary", size: "lg" });

const smallControlBaseClassName =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-sm transition-[background-color,border-color,color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] not-disabled:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:not-disabled:active:scale-100";

/**
 * 선택 칩·탭. 여러 개 중 하나를 고를 때 씁니다. 높이 36px, 고르면 딥그린.
 * 마우스를 올려도 뜨지 않습니다(자주 누르는 목록이라 색만 바뀜).
 */
export function chipClassName({
  selected = false,
  className = "",
}: { selected?: boolean; className?: string } = {}): string {
  const stateClassName = selected
    ? "border-primary bg-primary font-semibold text-white"
    : "border-border bg-white font-medium text-ink not-disabled:hover:bg-subtle";
  return `${smallControlBaseClassName} h-9 gap-2 border px-4 ${stateClassName} ${className}`.trim();
}

/** 페이지 번호·이전·다음. 36px 원, 지금 페이지는 딥그린. */
export function pageButtonClassName({
  current = false,
  className = "",
}: { current?: boolean; className?: string } = {}): string {
  const stateClassName = current
    ? "bg-primary font-semibold text-white"
    : "text-ink-control not-disabled:hover:bg-subtle";
  return `${smallControlBaseClassName} size-9 ${stateClassName} ${className}`.trim();
}

/**
 * 글자 버튼(초기화·모두 읽음 등). 회색 글자, 마우스를 올리면 진해지고 밑줄.
 * small: 댓글처럼 촘촘한 곳에서 12px 글씨.
 */
export function textButtonClassName({
  small = false,
  className = "",
}: { small?: boolean; className?: string } = {}): string {
  return `cursor-pointer ${small ? "text-xs" : "text-sm"} text-muted underline-offset-2 transition-colors duration-160 not-disabled:hover:text-ink not-disabled:hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 ${className}`.trim();
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export default function Button({
  type = "button",
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClassName({ variant, size, className })} {...props} />
  );
}
