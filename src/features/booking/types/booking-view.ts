/**
 * 마이페이지 예약 내역 타입. 예약 API 응답 칸 이름을 그대로 씁니다.
 * - 목록: GET /api/v1/bookings/me
 * - 상세: GET /api/v1/bookings/{bookingUuid}/detail
 * 화면에서 쓰지 않는 칸(상태 이력, 결제 기한)은 타입에 넣지 않았습니다.
 */
import type { Gender, ParticipantType, RefundRule } from "@/features/booking/types/booking";

/** 예약 상태 (백엔드 BookingStatus) */
export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "COMPLETED" | "CANCELED" | "NOSHOW";

/** 내 예약 목록 한 줄 */
export type MyBookingSummary = {
  bookingUuid: string;
  templeName: string;
  programTitle: string;
  /** 체험 날짜 (한국 날짜), 예: "2026-12-13" */
  startDate: string;
  adultCount: number;
  youthCount: number;
  status: BookingStatus;
};

/** 예약자 정보 */
export type MyBookingContact = {
  name: string;
  /** 숫자만, 예: "01012345678" */
  phone: string;
  requestNote: string | null;
};

/** 참가자 한 명 */
export type MyBookingParticipant = {
  representative: boolean;
  name: string;
  age: number;
  gender: Gender | null;
  type: ParticipantType;
  price: number;
};

/**
 * 취소·환불 안내. 취소할 수 있는 예약(결제 대기·예약 확정)에만 옵니다.
 * 예약 때 저장한 사찰 환불 규정과 오늘(한국 날짜) 기준으로 백엔드가 계산합니다.
 */
export type MyBookingRefundGuide = {
  rules: RefundRule[];
  /** 체험 시작일까지 남은 날 수 */
  daysBeforeStart: number;
  /** 오늘 취소하면 적용되는 규정. 맞는 구간이 없으면 null */
  todayRule: RefundRule | null;
  /** false면 환불 불가 기간 */
  refundable: boolean;
};

/** 예약 상세 (목록 칸 + 예약번호·금액·예약자·참가자·환불 안내) */
export type MyBookingDetail = MyBookingSummary & {
  bookingNumber: string;
  totalPrice: number;
  contact: MyBookingContact;
  participants: MyBookingParticipant[];
  refundGuide: MyBookingRefundGuide | null;
};

/** 예약 상세 불러오기 결과 (화면 문구는 서버에서 정함) */
export type MyBookingDetailResult =
  { ok: true; booking: MyBookingDetail } | { ok: false; message: string };

/** 예약 취소 응답. POST /api/v1/bookings/{bookingUuid}/cancel */
export type CancelMyBookingResponse = {
  bookingUuid: string;
  status: BookingStatus;
  /** 적용된 환불률(%) */
  refundRate: number;
  /** 환불 예정 금액(원 미만 버림). 실제 환불은 결제 서버가 처리합니다. */
  refundAmount: number;
};

/** 예약 취소 결과 (화면 문구는 서버에서 정함) */
export type CancelMyBookingResult =
  { ok: true; refundRate: number; refundAmount: number } | { ok: false; message: string };
