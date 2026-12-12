"use server";

import { z } from "zod";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { ApiError } from "@/lib/api/server-api-client";
import {
  cancelMyBooking,
  getCancelBookingErrorMessage,
  getMyBookingDetail,
} from "@/features/booking/api/my-booking-api";
import type {
  CancelMyBookingResult,
  MyBookingDetailResult,
} from "@/features/booking/types/booking-view";
import { CANCEL_REASON_MAX_LENGTH } from "@/features/booking/utils/booking-status";

/**
 * 예약 상세를 불러옵니다. (마이페이지 상세 패널이 열릴 때)
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다. 내 예약인지는 백엔드가 확인합니다.
 */
export async function getMyBookingDetailAction(
  bookingUuid: unknown,
): Promise<MyBookingDetailResult> {
  const parsed = z.guid().safeParse(bookingUuid);
  if (!parsed.success) {
    return { ok: false, message: "예약을 찾을 수 없어요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 확인해 주세요." };
  }

  try {
    const booking = await getMyBookingDetail(parsed.data);
    return { ok: true, booking };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (예약자 정보·서버 주소는 남기지 않음)
    console.error(
      "[booking] 예약 상세를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );

    if (error instanceof ApiError && error.status === 404) {
      return { ok: false, message: "예약을 찾을 수 없어요." };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 확인해 주세요." };
    }
    return { ok: false, message: "예약 상세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

const cancelInputSchema = z.object({
  bookingUuid: z.guid(),
  cancelReason: z.string().trim().min(1).max(CANCEL_REASON_MAX_LENGTH),
});

/**
 * 예약 취소. 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다.
 * 내 예약인지, 취소할 수 있는 상태인지, 환불 금액은 백엔드가 정합니다.
 */
export async function cancelMyBookingAction(input: unknown): Promise<CancelMyBookingResult> {
  const parsed = cancelInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "취소 사유를 입력해 주세요. (255자 이하)" };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요." };
  }

  try {
    const result = await cancelMyBooking(parsed.data.bookingUuid, parsed.data.cancelReason);
    return { ok: true, refundRate: result.refundRate, refundAmount: result.refundAmount };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (취소 사유·서버 주소는 남기지 않음)
    console.error(
      "[booking] 예약을 취소하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, message: getCancelBookingErrorMessage(error) };
  }
}
