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

/** 결제창 성공 뒤 성공 주소에 붙어 오는 값. 결제 승인 API에 그대로 넘깁니다. */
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
