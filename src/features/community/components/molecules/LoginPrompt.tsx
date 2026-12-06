"use client";

import { useEffect, useRef } from "react";
import PostLoginLink from "@/features/community/components/atoms/PostLoginLink";

/**
 * 로그인이 필요한 행동(좋아요·댓글·답글)을 눌렀을 때 버튼 아래에 뜨는 작은 안내.
 * 신고하기(ReportMenu)의 로그인 안내와 같은 모양입니다.
 * 감싼 요소가 position: relative 여야 그 아래에 붙습니다.
 *
 * 사용 예:
 *   <span className="relative">
 *     <button onClick={…}>좋아요</button>
 *     <LoginPrompt open={open} onClose={() => setOpen(false)} action="좋아요를 누를" />
 *   </span>
 */
type LoginPromptProps = {
  open: boolean;
  onClose: () => void;
  /** "로그인하면 ○○ 수 있어요"의 ○○ (예: 좋아요를 누를, 댓글을 쓸) */
  action: string;
  returnAnchor?: string;
  align?: "left" | "right";
};

export default function LoginPrompt({
  open,
  onClose,
  action,
  align = "left",
  returnAnchor,
}: LoginPromptProps) {
  const ref = useRef<HTMLDivElement>(null);

  // 바깥을 누르거나 Esc를 누르면 닫기 (안내를 연 버튼을 다시 누르는 것도 바깥으로 봄)
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // 연 클릭이 곧바로 닫기로 잡히지 않게 다음 순간부터 듣기
    const timer = setTimeout(() => {
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="로그인 안내"
      className={`absolute top-full z-30 mt-2 w-64 rounded-2xl border border-border bg-white px-4 py-3.5 text-sm shadow-[0_12px_30px_rgba(23,45,34,0.12)] ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      <p className="font-semibold text-ink">로그인이 필요해요</p>
      <p className="mt-1 text-xs leading-5 text-muted">로그인하면 {action} 수 있어요.</p>
      <div className="mt-3 flex justify-end gap-1.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-3.5 py-2 text-muted hover:text-ink"
        >
          취소
        </button>
        <PostLoginLink
          returnAnchor={returnAnchor}
          className="rounded-full bg-primary px-4 py-2 font-semibold text-white transition-colors hover:bg-primary-hover"
        />
      </div>
    </div>
  );
}
