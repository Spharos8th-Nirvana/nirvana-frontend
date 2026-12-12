import type { BookingStatus, MyBookingSummary } from "@/features/booking/types/booking-view";

/** 예약 상태 화면 이름 */
export const bookingStatusLabels: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "결제 대기",
  CONFIRMED: "예약 완료",
  COMPLETED: "체험 완료",
  CANCELED: "취소",
  NOSHOW: "미참석",
};

/** 상태 탭. 미참석(NOSHOW)은 탭이 없고 '전체'에서만 보입니다. */
export const bookingStatusTabs = [
  { id: "ALL", label: "전체" },
  { id: "PENDING_PAYMENT", label: "결제 대기" },
  { id: "CONFIRMED", label: "예약 완료" },
  { id: "COMPLETED", label: "체험 완료" },
  { id: "CANCELED", label: "취소" },
] as const;

export type BookingStatusTabId = (typeof bookingStatusTabs)[number]["id"];

/** 고른 탭에 맞는 예약만 남깁니다. */
export function filterBookingsByTab(bookings: MyBookingSummary[], tabId: BookingStatusTabId) {
  if (tabId === "ALL") {
    return bookings;
  }

  return bookings.filter((booking) => booking.status === tabId);
}

/** "2026-12-13" → "2026.12.13" */
export function formatBookingDate(date: string): string {
  return date.replaceAll("-", ".");
}

/**
 * 성인 2 · 청소년 1 (0명인 쪽은 뺍니다)
 * "성인 2" 안의 띄어쓰기는 줄이 바뀌지 않는 공백(\u00a0)이라, 칸이 좁으면 " · " 앞뒤에서만 줄이 바뀝니다.
 */
export function formatHeadcount(booking: Pick<MyBookingSummary, "adultCount" | "youthCount">) {
  const parts = [`성인\u00a0${booking.adultCount}`];

  if (booking.youthCount > 0) {
    parts.push(`청소년\u00a0${booking.youthCount}`);
  }

  return parts.join(" · ");
}

/** "01012345678" → "010-1234-5678" (모양이 다르면 받은 그대로) */
export function formatPhone(phone: string): string {
  if (/^\d{11}$/.test(phone)) {
    return `${phone.slice(0, 3)}-${phone.slice(3, 7)}-${phone.slice(7)}`;
  }
  if (/^\d{10}$/.test(phone)) {
    return `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
  }
  return phone;
}

/** 예약 취소 사유 최대 길이 (백엔드 CancelBookingRequest, DB changeReason VARCHAR(255)) */
export const CANCEL_REASON_MAX_LENGTH = 255;

/**
 * 오늘 취소하면 돌려받을 예상 금액. 백엔드와 같이 원 미만은 버립니다.
 * 화면 안내용이고, 최종 환불 금액은 취소 응답의 refundAmount입니다.
 */
export function estimateRefundAmount(totalPrice: number, refundRate: number): number {
  return Math.floor((totalPrice * refundRate) / 100);
}
