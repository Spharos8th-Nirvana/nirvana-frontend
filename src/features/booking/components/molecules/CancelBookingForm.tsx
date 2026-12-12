"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cancelMyBookingAction } from "@/actions/my-booking";
import type { MyBookingRefundGuide } from "@/features/booking/types/booking-view";
import {
  CANCEL_REASON_MAX_LENGTH,
  estimateRefundAmount,
} from "@/features/booking/utils/booking-status";
import { formatWon } from "@/shared/utils/format";

type CancelBookingFormProps = {
  bookingUuid: string;
  totalPrice: number;
  /** 예약 상세의 환불 안내. 상세를 불러오기 전이면 null (버튼 비활성) */
  refundGuide: MyBookingRefundGuide | null;
  onCanceled: (result: { refundRate: number; refundAmount: number }) => void;
};

const outlineButtonClassName =
  "inline-flex items-center justify-center rounded-full border border-border bg-white px-6 py-4 font-bold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40";

/**
 * 예약 확정 예약의 "예약 취소".
 * 버튼을 누르면 확인 단계(오늘 취소 시 환불 안내 + 취소 사유)가 열리고, 한 번 더 눌러야 취소됩니다.
 * 환불률·금액은 백엔드가 정하고, 여기서는 예약 상세의 환불 안내로 미리 보여 줍니다.
 */
export default function CancelBookingForm({
  bookingUuid,
  totalPrice,
  refundGuide,
  onCanceled,
}: CancelBookingFormProps) {
  const reasonId = useId();
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  // 화면 상태가 바뀌기 전에 빠르게 두 번 눌러도 취소 요청을 한 번만 보냅니다.
  const inFlightRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // 확인 단계가 열리면 사유 입력 칸으로 포커스를 옮깁니다.
  useEffect(() => {
    if (isOpen) reasonRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button
        type="button"
        disabled={!refundGuide}
        onClick={() => setIsOpen(true)}
        className={`${outlineButtonClassName} w-full`}
      >
        예약 취소
      </button>
    );
  }

  const todayRate = refundGuide?.refundable ? (refundGuide.todayRule?.refundRate ?? 0) : 0;
  const trimmedReason = reason.trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedReason || isSubmitting || inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setIsSubmitting(true);
    setMessage(null);

    try {
      const result = await cancelMyBookingAction({ bookingUuid, cancelReason: trimmedReason });
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      onCanceled({ refundRate: result.refundRate, refundAmount: result.refundAmount });
    } catch {
      setMessage("예약을 취소하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} aria-label="예약 취소 확인">
      {/* 오늘 취소하면 적용되는 환불 안내 */}
      <div className="rounded-default bg-subtle px-4 py-3 text-sm">
        {todayRate > 0 ? (
          <>
            <p className="font-semibold text-ink">오늘 취소하면 {todayRate}% 환불돼요.</p>
            <p className="mt-1 text-muted">
              예상 환불 금액 {formatWon(estimateRefundAmount(totalPrice, todayRate))}
            </p>
          </>
        ) : (
          <p className="font-semibold text-error">지금 취소하면 환불되지 않아요.</p>
        )}
        {refundGuide && (
          <p className="mt-1 text-xs text-muted">
            체험일까지 {refundGuide.daysBeforeStart}일 남았어요. 환불 금액은 사찰 환불 규정에 따라
            정해져요.
          </p>
        )}
      </div>

      <label htmlFor={reasonId} className="mt-4 block text-sm font-semibold text-ink">
        취소 사유
        <span className="ml-1 text-error" aria-hidden="true">
          *
        </span>
      </label>
      <textarea
        ref={reasonRef}
        id={reasonId}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={CANCEL_REASON_MAX_LENGTH}
        required
        rows={3}
        placeholder="예: 일정이 바뀌었어요"
        aria-describedby={`${reasonId}-count`}
        className="mt-2 w-full resize-none rounded-md border border-border px-3 py-2 text-base text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-primary sm:text-sm"
      />
      <p id={`${reasonId}-count`} className="mt-1 text-right text-xs text-muted">
        {reason.length}/{CANCEL_REASON_MAX_LENGTH}
      </p>

      {message && (
        <p role="alert" className="mt-2 text-center text-xs text-error">
          {message}
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            setMessage(null);
          }}
          disabled={isSubmitting}
          className={outlineButtonClassName}
        >
          돌아가기
        </button>
        <button
          type="submit"
          disabled={!trimmedReason || isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex items-center justify-center rounded-full bg-error px-6 py-4 font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSubmitting ? "취소하는 중…" : "예약 취소하기"}
        </button>
      </div>
    </form>
  );
}
