import "server-only";

import { serverApiData, type PageResponse } from "@/lib/api/api-response";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  CancelMyBookingResponse,
  MyBookingDetail,
  MyBookingSummary,
} from "@/features/booking/types/booking-view";

/**
 * 마이페이지 예약 API (서버에서만 부름, 로그인 필요). 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙입니다.
 * 내 예약인지는 백엔드가 확인합니다. (남의 예약이나 없는 예약은 404)
 */

/** 내 예약 목록 (최근 신청 순, 최대 100개) */
export async function getMyBookings(): Promise<MyBookingSummary[]> {
  const page = await serverApiData<PageResponse<MyBookingSummary>>("/api/v1/bookings/me?size=100");
  return page.content;
}

/** 예약 상세 */
export async function getMyBookingDetail(bookingUuid: string): Promise<MyBookingDetail> {
  return serverApiData<MyBookingDetail>(
    `/api/v1/bookings/${encodeURIComponent(bookingUuid)}/detail`,
  );
}

/**
 * 예약 취소 (결제 대기·예약 확정만). 좌석을 돌려주고, 확정 예약은 환불 규정에 맞춰 환불 금액을 정합니다.
 * 사유는 예약 상태 이력에 남습니다. 실제 카드 환불은 결제 서버가 처리합니다.
 */
export async function cancelMyBooking(
  bookingUuid: string,
  cancelReason: string,
): Promise<CancelMyBookingResponse> {
  const body = await serverApiRequest<{ success: boolean; data: CancelMyBookingResponse | null }>(
    `/api/v1/bookings/${encodeURIComponent(bookingUuid)}/cancel`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cancelReason }),
    },
  );
  if (!body.success || !body.data) {
    throw new ApiError("Backend API returned no data.", 502);
  }
  return body.data;
}

/** 예약 취소 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
export function getCancelBookingErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "BOOKING_NOT_CANCELABLE":
        return "이미 취소됐거나 이용이 끝난 예약이라 취소할 수 없어요. 예약 내역을 새로 고침해 주세요.";
      case "BOOKING_NOT_FOUND":
        return "예약을 찾을 수 없어요.";
      case "VALIDATION_FAILED":
        return "취소 사유를 다시 확인해 주세요. (255자 이하)";
    }
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.";
    if (error.status === 404) return "예약을 찾을 수 없어요.";
    return "예약을 취소하지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
  return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
}
