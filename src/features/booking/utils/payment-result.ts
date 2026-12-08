import type { PaymentStatus } from "../types/payment";

/** 결제 결과 화면에 보일 내용 */
export type PaymentResultView = {
  status: "succeeded" | "pending" | "failed";
  title: string;
  description: string;
};

/** 결과를 아직 모르는 상태. 결제 상세를 한 번 더 확인합니다. */
export const PENDING_PAYMENT_STATUSES: PaymentStatus[] = ["APPROVING", "UNKNOWN"];

/** 결제 상태 → 화면 문구 */
export function getPaymentStatusView(status: PaymentStatus): PaymentResultView {
  switch (status) {
    case "SUCCEEDED":
      return {
        status: "succeeded",
        title: "결제가 완료됐어요",
        description: "예약이 확정됐어요. 예약 내역에서 자세한 내용을 볼 수 있어요.",
      };
    case "FAILED":
      return {
        status: "failed",
        title: "결제가 승인되지 않았어요",
        description: "카드사에서 결제를 승인하지 않았어요. 다른 카드로 다시 시도해 주세요.",
      };
    case "EXPIRED":
      return {
        status: "failed",
        title: "결제 기한이 지났어요",
        description: "결제 기한이 지나 결제하지 않았어요. 예약 내역에서 예약 상태를 확인해 주세요.",
      };
    case "CANCELED":
      return {
        status: "failed",
        title: "취소된 결제예요",
        description: "이 결제는 취소됐어요. 예약 내역에서 예약 상태를 확인해 주세요.",
      };
    default:
      // APPROVING·UNKNOWN 등: 돈이 빠졌는지 아직 모르는 상태라 "실패"라고 말하지 않습니다.
      return {
        status: "pending",
        title: "결제를 확인하고 있어요",
        description:
          "카드사 응답을 기다리고 있어요. 잠시 후 예약 내역에서 결제 상태를 확인해 주세요. 결제를 다시 시도하지 마세요.",
      };
  }
}

/** 승인 요청 오류 → 화면 문구. code·status만 보고, 서버 오류 내용은 화면에 내보내지 않습니다. */
export function getConfirmErrorView(
  error: { status: number; code?: string } | null,
): PaymentResultView {
  if (error) {
    if (error.code === "PAYMENT_ORDER_MISMATCH" || error.code === "PAYMENT_AMOUNT_MISMATCH") {
      return {
        status: "failed",
        title: "결제 정보가 맞지 않아요",
        description:
          "예약과 결제 정보가 달라 결제를 승인하지 않았어요. 처음부터 다시 시도해 주세요.",
      };
    }
    if (error.code === "PAYMENT_EXPIRED" || error.code === "BOOKING_NOT_PAYABLE") {
      return getPaymentStatusView("EXPIRED");
    }
    if (error.code === "PAYMENT_STATUS_CONFLICT") {
      return {
        status: "pending",
        title: "이미 처리된 결제예요",
        description: "예약 내역에서 결제 상태를 확인해 주세요.",
      };
    }
    if (error.status === 401) {
      return {
        status: "pending",
        title: "로그인이 필요해요",
        description:
          "로그인이 풀려 결제를 확인하지 못했어요. 로그인한 뒤 예약 내역에서 결제 상태를 확인해 주세요.",
      };
    }
    if (error.status === 403 || error.status === 404) {
      return {
        status: "failed",
        title: "결제 정보를 찾을 수 없어요",
        description: "내 결제가 아니거나 없는 결제예요. 예약 내역에서 확인해 주세요.",
      };
    }
  }
  // 서버 오류·연결 실패: 결제가 됐는지 모르므로 다시 결제하지 말라고 안내합니다.
  return {
    status: "pending",
    title: "결제 결과를 확인하지 못했어요",
    description:
      "잠시 후 예약 내역에서 결제 상태를 확인해 주세요. 결제가 이미 됐을 수 있으니 다시 결제하지 마세요.",
  };
}
