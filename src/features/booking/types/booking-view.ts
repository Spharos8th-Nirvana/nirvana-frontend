/**
 * 마이페이지 예약 내역 타입. 예약 API 응답 칸 이름을 그대로 씁니다.
 * - 목록: GET /api/v1/bookings/me
 * - 상세: GET /api/v1/bookings/{bookingUuid}/detail
 * 화면에서 쓰지 않는 칸(상태 이력, 환불 안내, 결제 기한)은 타입에 넣지 않았습니다.
 */
import type { Gender, ParticipantType } from "@/features/booking/types/booking";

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

/** 예약 상세 (목록 칸 + 예약번호·금액·예약자·참가자) */
export type MyBookingDetail = MyBookingSummary & {
  bookingNumber: string;
  totalPrice: number;
  contact: MyBookingContact;
  participants: MyBookingParticipant[];
};

/** 예약 상세 불러오기 결과 (화면 문구는 서버에서 정함) */
export type MyBookingDetailResult =
  { ok: true; booking: MyBookingDetail } | { ok: false; message: string };
