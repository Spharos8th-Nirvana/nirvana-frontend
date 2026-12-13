import type { ReactNode } from "react";
import { buttonClassName } from "@/shared/components/ui/Button";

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
      className={buttonClassName({
        variant: "outline",
        size: "icon",
        className: `touch-manipulation ${className}`,
      })}
    >
      {children}
    </button>
  );
}
