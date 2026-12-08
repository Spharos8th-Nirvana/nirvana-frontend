import type { PaymentFailParams, PaymentSuccessParams } from "../types/payment";

type SearchParams = Record<string, string | string[] | undefined>;

/** Toss 주문번호 규칙: 영문·숫자·`-`·`_`·`=`, 6~64자 */
const ORDER_ID_PATTERN = /^[A-Za-z0-9_=-]{6,64}$/;
/** 우리 주문번호 = 결제 번호(paymentUuid), UUID 모양 */
const PAYMENT_UUID_PATTERN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const PAYMENT_KEY_PATTERN = /^[A-Za-z0-9_=-]{1,200}$/;
const AMOUNT_PATTERN = /^[1-9]\d{0,9}$/;
const FAIL_CODE_PATTERN = /^[A-Z0-9_]{1,50}$/;

/** 같은 이름이 여러 번 오면(배열) 믿지 않고 버립니다. */
function pickOne(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/**
 * 성공 주소의 `paymentKey`·`orderId`·`amount`를 꺼냅니다.
 * 우리 주문번호는 결제 번호(UUID)라서 `orderId`가 UUID 모양인지 확인합니다.
 * 주소는 누구나 고쳐 쓸 수 있으므로 모양만 확인하고, 금액이 맞는지는 백엔드 승인 단계에서 최종 확인합니다.
 */
export function parsePaymentSuccessParams(query: SearchParams): PaymentSuccessParams | null {
  const paymentKey = pickOne(query.paymentKey);
  const orderId = pickOne(query.orderId);
  const amount = pickOne(query.amount);

  if (
    !paymentKey ||
    !PAYMENT_KEY_PATTERN.test(paymentKey) ||
    !orderId ||
    !PAYMENT_UUID_PATTERN.test(orderId) ||
    !amount ||
    !AMOUNT_PATTERN.test(amount)
  ) {
    return null;
  }

  return { paymentKey, orderId, amount: Number(amount) };
}

/**
 * 실패 주소의 `code`·`orderId`를 꺼냅니다.
 * 주소의 `message`는 누구나 바꿔 넣을 수 있어서 화면에 그대로 보여 주지 않고, `code`로 우리 문구를 고릅니다.
 */
export function parsePaymentFailParams(query: SearchParams): PaymentFailParams {
  const code = pickOne(query.code);
  const orderId = pickOne(query.orderId);

  return {
    code: code && FAIL_CODE_PATTERN.test(code) ? code : "UNKNOWN_ERROR",
    orderId: orderId && ORDER_ID_PATTERN.test(orderId) ? orderId : null,
  };
}

/** 자주 나오는 Toss 실패 코드만 따로 안내하고, 나머지는 기본 문구를 씁니다. */
const paymentFailMessages: Record<string, string> = {
  PAY_PROCESS_CANCELED: "결제를 취소했어요.",
  PAY_PROCESS_ABORTED: "결제가 중간에 멈췄어요. 다시 시도해 주세요.",
  REJECT_CARD_COMPANY: "카드사에서 결제를 거절했어요. 다른 카드로 시도해 주세요.",
};

export function getPaymentFailMessage(code: string): string {
  return paymentFailMessages[code] ?? "결제를 완료하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
