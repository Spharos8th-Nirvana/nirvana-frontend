"use client";

import { useEffect, useId, useRef, useState } from "react";
import PostLoginLink from "@/features/community/components/atoms/PostLoginLink";
import { useAuth } from "@/shared/hooks/useAuth";

/**
 * ⋮(세로 점 3개) 메뉴 → 신고하기
 * - 누르면 "게시글 신고하기"(또는 "댓글 신고하기") 메뉴가 나옵니다.
 * - 로그인하지 않았으면 로그인 안내를, 로그인했으면 사유를 골라 신고합니다.
 * - 로그인 상태는 useAuth 에서 받습니다. 신고 API는 아직 없어 "접수됐어요"까지만 보여 줍니다(목업).
 *
 * 사용 예:
 *   <ReportMenu targetLabel="게시글" />
 *   <ReportMenu targetLabel="댓글" size="sm" />
 */

const reasons = ["스팸·홍보", "욕설·비하", "개인정보 노출", "음란·불쾌한 내용", "기타"];

type ReportMenuProps = {
  /** 무엇을 신고하는지 (게시글 / 댓글) */
  targetLabel: string;
  size?: "md" | "sm";
};

type Step = "closed" | "menu" | "login" | "reasons" | "done";

export default function ReportMenu({ targetLabel, size = "md" }: ReportMenuProps) {
  const { isLoggedIn } = useAuth();
  const [step, setStep] = useState<Step>("closed");
  const [reason, setReason] = useState("");
  const [reported, setReported] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (step === "closed") return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setStep("closed");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStep("closed");
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [step]);

  // 접수 안내는 잠깐 보여 주고 닫기
  useEffect(() => {
    if (step !== "done") return;
    const timer = setTimeout(() => setStep("closed"), 2200);
    return () => clearTimeout(timer);
  }, [step]);

  const buttonSize = size === "sm" ? "size-8" : "size-9";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-label={`${targetLabel} 더보기`}
        aria-haspopup="menu"
        aria-expanded={step !== "closed"}
        aria-controls={menuId}
        onClick={() => setStep((current) => (current === "closed" ? "menu" : "closed"))}
        className={`flex ${buttonSize} items-center justify-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-ink`}
      >
        <svg aria-hidden="true" width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {step !== "closed" && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-30 mt-1 w-60 rounded-2xl border border-border bg-white p-2 text-sm shadow-[0_12px_30px_rgba(23,45,34,0.12)]"
        >
          {step === "menu" && (
            <div role="menu">
              <button
                type="button"
                role="menuitem"
                disabled={reported}
                onClick={() => setStep(isLoggedIn ? "reasons" : "login")}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-error transition-colors hover:bg-subtle disabled:cursor-default disabled:text-muted disabled:hover:bg-transparent"
              >
                <svg
                  aria-hidden="true"
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 21V4h11l-1.5 4L16 12H5" />
                </svg>
                {reported ? "이미 신고했어요" : `${targetLabel} 신고하기`}
              </button>
            </div>
          )}

          {step === "login" && (
            <div className="px-3 py-2.5">
              <p className="font-semibold text-ink">로그인이 필요해요</p>
              <p className="mt-1 text-xs leading-5 text-muted">
                로그인하면 {targetLabel}을 신고할 수 있어요.
              </p>
              <div className="mt-3 flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setStep("closed")}
                  className="rounded-full px-3.5 py-2 text-muted hover:text-ink"
                >
                  취소
                </button>
                <PostLoginLink className="rounded-full bg-primary px-4 py-2 font-semibold text-white transition-colors hover:bg-primary-hover" />
              </div>
            </div>
          )}

          {step === "reasons" && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!reason) return;
                setReported(true);
                setStep("done");
              }}
            >
              <fieldset>
                <legend className="px-3 pt-1 pb-2 font-semibold text-ink">
                  {targetLabel} 신고 사유
                </legend>
                {reasons.map((item) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-ink hover:bg-subtle"
                  >
                    <input
                      type="radio"
                      name={`${menuId}-reason`}
                      value={item}
                      checked={reason === item}
                      onChange={() => setReason(item)}
                      className="size-4 accent-primary"
                    />
                    {item}
                  </label>
                ))}
              </fieldset>
              <div className="mt-2 flex justify-end gap-1.5 px-1 pb-1">
                <button
                  type="button"
                  onClick={() => setStep("closed")}
                  className="rounded-full px-3.5 py-2 text-muted hover:text-ink"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={!reason}
                  className="rounded-full bg-primary px-4 py-2 font-semibold text-white disabled:opacity-40"
                >
                  신고하기
                </button>
              </div>
            </form>
          )}

          {step === "done" && (
            <p role="status" className="px-3 py-3 text-ink">
              신고가 접수됐어요.
              <span className="mt-1 block text-xs text-muted">확인 후 조치할게요.</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
