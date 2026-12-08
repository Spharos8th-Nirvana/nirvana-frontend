import "server-only";

import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  ConfirmPaymentRequest,
  ConfirmPaymentResponse,
  PaymentDetail,
  PaymentMethod,
  PreparePaymentResponse,
} from "@/features/booking/types/payment";

/**
 * 결제 API (서버에서만 부름). 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙입니다.
 * 금액·주문번호 확인과 Toss 승인은 백엔드가 합니다. 프론트는 받은 값을 그대로 넘기기만 합니다.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

/** 결제 준비. 같은 Idempotency-Key로 다시 보내면 처음 만든 결제를 돌려줍니다. */
export async function preparePayment(
  bookingUuid: string,
  method: PaymentMethod,
  idempotencyKey: string,
): Promise<PreparePaymentResponse> {
  const response = await serverApiRequest<ApiResponse<PreparePaymentResponse>>(
    `/api/v1/bookings/${encodeURIComponent(bookingUuid)}/payments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({ method }),
    },
  );
  return response.data;
}

/** 카드 승인. 같은 paymentKey로 다시 보내면 처음 승인 결과와 이어집니다(새로 고침해도 두 번 결제되지 않음). */
export async function confirmPayment(
  paymentUuid: string,
  request: ConfirmPaymentRequest,
): Promise<ConfirmPaymentResponse> {
  const response = await serverApiRequest<ApiResponse<ConfirmPaymentResponse>>(
    `/api/v1/payments/${encodeURIComponent(paymentUuid)}/confirm`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
  );
  return response.data;
}

/** 결제 상세 (내 결제만) */
export async function getPaymentDetail(paymentUuid: string): Promise<PaymentDetail> {
  const response = await serverApiRequest<ApiResponse<PaymentDetail>>(
    `/api/v1/payments/${encodeURIComponent(paymentUuid)}`,
  );
  return response.data;
}

/** 결제 준비 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
export function getPrepareErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "PAYMENT_ALREADY_IN_PROGRESS":
        return "이미 진행 중이거나 완료된 결제가 있어요. 예약 내역에서 결제 상태를 확인해 주세요.";
      case "BOOKING_NOT_PAYABLE":
        return "지금은 결제할 수 없는 예약이에요. 결제 기한이 지났는지 확인해 주세요.";
      case "PAYMENT_METHOD_UNAVAILABLE":
        return "지금은 사용할 수 없는 결제 수단이에요.";
      case "PAYMENT_METHOD_MISMATCH":
        return "처음 고른 결제 수단으로 결제해 주세요.";
      case "PAYMENT_TARGET_NOT_READY":
        return "결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.";
      case "PAYMENT_TARGET_NOT_FOUND":
        return "결제할 예약을 찾을 수 없어요.";
    }
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 403) return "내 예약만 결제할 수 있어요.";
    return "결제를 준비하지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
  return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
}
