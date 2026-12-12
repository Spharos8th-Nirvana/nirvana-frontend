"use server";

import { z } from "zod";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { ApiError } from "@/lib/api/server-api-client";
import { getPrepareErrorMessage, preparePayment } from "@/features/booking/api/payment-api";
import type { PreparePaymentResult } from "@/features/booking/types/payment";
import {
  PREPARE_PAYMENT_RETRY_DELAYS_MS,
  retryWithDelays,
} from "@/features/booking/utils/retry-with-delays";

/**
 * 예약 직후에는 결제 대상 등록(백엔드 Kafka 소비)이 조금 늦어 409 PAYMENT_TARGET_NOT_READY가 올 수 있습니다.
 * 이 경우만 짧게 다시 시도합니다. 다른 오류는 바로 화면 안내로 넘깁니다.
 */
const isPaymentTargetNotReady = (error: unknown) =>
  error instanceof ApiError && error.status === 409 && error.code === "PAYMENT_TARGET_NOT_READY";

const prepareInputSchema = z.object({
  bookingUuid: z.guid(),
  /** 같은 결제 시도 동안 화면이 한 번 만들어 계속 쓰는 값 (두 번 눌러도 결제 1개) */
  idempotencyKey: z.string().min(1).max(100),
});

/**
 * 카드 결제 준비 → 결제창에 넘길 값을 돌려줍니다.
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다. 내 예약인지는 백엔드가 확인합니다.
 */
export async function preparePaymentAction(input: unknown): Promise<PreparePaymentResult> {
  const parsed = prepareInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "결제 정보를 확인할 수 없어요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요." };
  }

  try {
    // 재시도마다 같은 예약·같은 본문·같은 Idempotency-Key를 보냅니다. (결제 1개만 만들어짐)
    const prepared = await retryWithDelays(
      () => preparePayment(parsed.data.bookingUuid, "CARD", parsed.data.idempotencyKey),
      isPaymentTargetNotReady,
      PREPARE_PAYMENT_RETRY_DELAYS_MS,
    );

    return {
      ok: true,
      payment: {
        customerKey: prepared.customerKey,
        orderId: prepared.orderId,
        orderName: prepared.orderName,
        amount: prepared.amount,
        successUrl: prepared.successUrl,
        failUrl: prepared.failUrl,
      },
    };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[payment] 결제를 준비하지 못했습니다.",
      String(error),
      error instanceof ApiError ? { status: error.status, code: error.code } : "",
    );
    return { ok: false, message: getPrepareErrorMessage(error) };
  }
}
