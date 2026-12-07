"use client";

import { loadTossPayments, type TossPaymentsPayment } from "@tosspayments/tosspayments-sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TossCardPaymentRequest } from "../types/payment";

/** 브라우저용 공개 키라 NEXT_PUBLIC_으로 둡니다. 시크릿 키(test_sk…)는 백엔드에만 있습니다. */
const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;

export type TossPaymentError = "config" | "load" | "request";

export const tossPaymentErrorMessages: Record<TossPaymentError, string> = {
  config: "결제 설정이 아직 준비되지 않았어요. 잠시 후 다시 시도해 주세요.",
  load: "결제창을 불러오지 못했어요. 네트워크를 확인하고 다시 시도해 주세요.",
  request: "결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.",
};

/** 구매자가 결제창을 닫은 경우. 오류 문구를 띄우지 않습니다. */
function isUserCancel(cause: unknown): boolean {
  return (
    typeof cause === "object" && cause !== null && "code" in cause && cause.code === "USER_CANCEL"
  );
}

/** 떠 있는 결제창을 닫습니다. 진행 중인 결제가 없으면 SDK가 에러를 던지므로 조용히 넘깁니다. */
function destroyQuietly(payment: TossPaymentsPayment) {
  try {
    void payment.destroy().catch(() => undefined);
  } catch {
    // NO_ACTIVE_PAYMENT_REQUEST
  }
}

/**
 * Toss 결제창(구버전, `tossPayments.payment()`)을 Redirect 방식으로 엽니다.
 * Promise 방식은 모바일에서 쓸 수 없어서 쓰지 않습니다.
 * 결제창 인증이 끝나면 Toss가 successUrl·failUrl로 화면을 옮깁니다.
 */
export function useTossPayment() {
  const paymentRef = useRef<TossPaymentsPayment | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState<TossPaymentError | null>(null);

  // 화면을 떠날 때 결제창 iframe이 남지 않게 닫습니다.
  useEffect(() => {
    return () => {
      if (paymentRef.current) {
        destroyQuietly(paymentRef.current);
      }
    };
  }, []);

  const requestCardPayment = useCallback(async (request: TossCardPaymentRequest) => {
    if (!clientKey) {
      setError("config");
      return;
    }

    setIsRequesting(true);
    setError(null);

    let payment: TossPaymentsPayment;
    try {
      const tossPayments = await loadTossPayments(clientKey);
      payment = tossPayments.payment({ customerKey: request.customerKey });
      paymentRef.current = payment;
    } catch {
      setError("load");
      setIsRequesting(false);
      return;
    }

    try {
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: request.amount },
        orderId: request.orderId,
        orderName: request.orderName,
        successUrl: request.successUrl,
        failUrl: request.failUrl,
        customerName: request.customerName,
        customerEmail: request.customerEmail,
        customerMobilePhone: request.customerMobilePhone,
      });
    } catch (cause) {
      if (!isUserCancel(cause)) {
        setError("request");
      }
      setIsRequesting(false);
    }
  }, []);

  return { requestCardPayment, isRequesting, error };
}
