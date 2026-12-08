import "server-only";

import { serverApiData, type PageResponse } from "@/lib/api/api-response";
import type { MyBookingDetail, MyBookingSummary } from "@/features/booking/types/booking-view";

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
