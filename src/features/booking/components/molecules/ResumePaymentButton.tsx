"use client";

import { useRef, useState } from "react";
import { preparePaymentAction } from "@/actions/payment";
import { tossPaymentErrorMessages, useTossPayment } from "@/features/booking/hooks/useTossPayment";
import type { MyBookingContact } from "@/features/booking/types/booking-view";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

type ResumePaymentButtonProps = {
  bookingUuid: string;
  /** 예약 상세의 예약자. 결제창에 이름·전화번호를 미리 채웁니다. 상세를 불러오기 전이면 null (버튼 비활성) */
  contact: MyBookingContact | null;
};

/**
 * 결제 대기 예약의 "결제하기". 결제 준비 → Toss 카드 결제창 (예약 3단계와 같은 흐름, 예약 신청은 건너뜀)
 * - 결제 요청 키는 패널이 열려 있는 동안 한 번 만들어 계속 씁니다. 결제창을 닫고 다시 눌러도 결제가 하나만 생깁니다.
 * - 결제 기한이 지났는지, 이미 승인 중인지는 백엔드가 판단하고(BOOKING_NOT_PAYABLE 등) 그 문구를 보여 줍니다.
 */
export default function ResumePaymentButton({ bookingUuid, contact }: ResumePaymentButtonProps) {
  const paymentKeyRef = useRef<string | null>(null);
  // 화면 상태가 바뀌기 전에 빠르게 두 번 눌러도 결제 준비를 한 번만 부릅니다.
  const inFlightRef = useRef(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { requestCardPayment, isRequesting, error: tossError } = useTossPayment();

  const busy = isPreparing || isRequesting;

  const handleClick = async () => {
    if (!contact || busy || inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setIsPreparing(true);
    setNotice(null);

    try {
      paymentKeyRef.current ??= crypto.randomUUID();
      const prepared = await preparePaymentAction({
        bookingUuid,
        idempotencyKey: paymentKeyRef.current,
      });
      if (!prepared.ok) {
        setNotice(prepared.message);
        return;
      }

      // 결제창으로 넘어가면 Toss가 성공·실패 주소로 화면을 옮깁니다.
      await requestCardPayment({
        ...prepared.payment,
        customerName: contact.name,
        customerMobilePhone: contact.phone,
      });
    } catch {
      setNotice("결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      inFlightRef.current = false;
      setIsPreparing(false);
    }
  };

  const message = notice ?? (tossError ? tossPaymentErrorMessages[tossError] : null);

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!contact || busy}
        aria-busy={busy}
        className={`${primaryButtonClassName} w-full`}
      >
        {busy ? "결제창을 여는 중…" : "결제하기"}
      </button>
      {message ? (
        <p role="alert" className="mt-2 text-center text-xs text-error">
          {message}
        </p>
      ) : (
        <p className="mt-2 text-center text-xs text-muted">
          카드 결제만 할 수 있어요. 결제 기한이 지나면 예약이 자동으로 취소돼요.
        </p>
      )}
    </>
  );
}
