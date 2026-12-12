import type { ReactNode } from "react";
import { EASE_OUT, FOCUS_RING } from "@/features/temple/utils/temple-detail-style";

/** 가로로 넘기는 줄 아래의 동그란 버튼 (이전·다음·멈춤) */
export default function CarouselButton({
  label,
  disabled = false,
  className = "",
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-11 touch-manipulation items-center justify-center rounded-full border border-primary/25 text-primary transition-[border-color,opacity,transform] duration-150 ${EASE_OUT} hover:border-primary active:scale-[0.97] ${FOCUS_RING} disabled:cursor-default disabled:opacity-30 disabled:active:scale-100 motion-reduce:transition-none ${className}`}
    >
      {children}
    </button>
  );
}
