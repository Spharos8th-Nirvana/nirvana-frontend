import type { ReactNode } from "react";

/*
 * 사찰 상세에서만 쓰는 선 아이콘. 크기는 className(size-4 등)으로 정합니다.
 * 여러 기능에서 쓰게 되면 src/shared/components/ui/Icons.tsx로 옮깁니다.
 */

function IconBase({ className = "size-4", children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

/** 오른쪽 화살표 (left면 뒤집음) */
export function ArrowIcon({
  direction,
  className = "size-4",
}: {
  direction: "left" | "right";
  className?: string;
}) {
  return (
    <IconBase className={`${className} ${direction === "left" ? "rotate-180" : ""}`}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </IconBase>
  );
}

/** 꺾쇠 (이전·다음 버튼) */
export function ChevronIcon({
  direction,
  className = "size-4",
}: {
  direction: "left" | "right";
  className?: string;
}) {
  return (
    <IconBase className={`${className} ${direction === "left" ? "rotate-180" : ""}`}>
      <path d="m9 6 6 6-6 6" />
    </IconBase>
  );
}

export function PinIcon() {
  return (
    <IconBase>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </IconBase>
  );
}

export function PhoneIcon() {
  return (
    <IconBase>
      <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </IconBase>
  );
}

/** 새 창 열기 */
export function ExternalIcon() {
  return (
    <IconBase>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </IconBase>
  );
}

/** 크게 보기 */
export function ExpandIcon() {
  return (
    <IconBase>
      <path d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6" />
    </IconBase>
  );
}

/** 닫기(X) */
export function CloseIcon() {
  return (
    <IconBase className="size-5">
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  );
}

/** 멈춤 (자동 넘김 멈추기) */
export function PauseIcon({ className = "size-4" }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M9 5v14M15 5v14" />
    </IconBase>
  );
}

/** 재생 (자동 넘김 다시 켜기) */
export function PlayIcon({ className = "size-4" }: { className?: string }) {
  return (
    <IconBase className={className}>
      <path d="M8 5.5v13l10-6.5-10-6.5Z" />
    </IconBase>
  );
}
