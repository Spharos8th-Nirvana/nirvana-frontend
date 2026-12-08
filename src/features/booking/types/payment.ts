/**
 * Toss 카드 결제창에 넘기는 값.
 * 금액·주문번호·고객 키·성공/실패 주소는 모두 백엔드 결제 준비 응답에서 받은 값을 그대로 씁니다.
 * (프론트가 금액을 계산해서 넣지 않습니다)
 */
export type TossCardPaymentRequest = {
  customerKey: string;
  orderId: string;
  orderName: string;
  amount: number;
  successUrl: string;
  failUrl: string;
  customerName?: string;
  customerEmail?: string;
  customerMobilePhone?: string;
};

/**
 * 결제창 성공 뒤 성공 주소에 붙어 오는 값. 결제 승인 API에 그대로 넘깁니다.
 * orderId는 Toss가 쓰는 이름이고, 값은 우리 결제 번호(paymentUuid)와 같습니다. (결제 담당 확인)
 */
export type PaymentSuccessParams = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

/** 결제창 실패 뒤 실패 주소에 붙어 오는 값 */
export type PaymentFailParams = {
  code: string;
  orderId: string | null;
};

/** 결제 수단. 지금 백엔드 결제 준비는 카드(CARD)만 받습니다. */
export type PaymentMethod = "CARD" | "VIRTUAL_ACCOUNT";

/**
 * 결제 거래 상태 (백엔드 TransactionStatus).
 * APPROVING: 승인 중, UNKNOWN: 카드사 결과를 아직 모름(백엔드가 다시 확인), SUCCEEDED: 결제 완료
 */
export type PaymentStatus =
  | "READY"
  | "APPROVING"
  | "WAITING_DEPOSIT"
  | "UNKNOWN"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELED"
  | "EXPIRED";

/** 결제 준비 응답 (201). POST /api/v1/bookings/{bookingUuid}/payments */
export type PreparePaymentResponse = {
  paymentUuid: string;
  bookingUuid: string;
  /** Toss에 넘길 주문번호. 값은 paymentUuid와 같습니다. */
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  /**
   * 결제 기한 (기록 시각). 팀 규칙은 Z가 붙은 UTC(예: 2026-12-08T05:40:00Z)인데,
   * 지금 백엔드는 Z 없이 보냅니다. 백엔드가 Instant로 바꾸기로 했고, 바뀌기 전에는 화면에 보여 주지 않습니다.
   */
  paymentExpiresAt: string;
  orderName: string;
  /** Toss customerKey (회원 UUID) */
  customerKey: string;
  successUrl: string;
  failUrl: string;
};

/** 카드 승인 요청. POST /api/v1/payments/{paymentUuid}/confirm */
export type ConfirmPaymentRequest = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

/** 카드 승인 응답 (200) */
export type ConfirmPaymentResponse = {
  paymentUuid: string;
  status: PaymentStatus;
};

/** 결제 상세. GET /api/v1/payments/{paymentUuid} */
export type PaymentDetail = {
  paymentUuid: string;
  bookingUuid: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  /** 승인 시각 (기록 시각, 승인 전에는 null). 결제 기한과 같은 이유로 아직 화면에 보여 주지 않습니다. */
  approvedAt: string | null;
};

/** 결제 준비 결과 (Server Action → 화면). 성공하면 결제창에 넘길 값을 돌려줍니다. */
export type PreparePaymentResult =
  { ok: true; payment: TossCardPaymentRequest } | { ok: false; message: string };
