/**
 * 예약 정보 입력(2단계) 타입.
 * DB nirvana_booking.bookings / bookingParticipants 구조를 참고했습니다.
 * 실제 요청·응답 타입은 API(Swagger) 확정 후 맞춥니다.
 */

/** DB ENUM('MALE', 'FEMALE'). 빈 문자열은 선택 안 함 */
export type Gender = "MALE" | "FEMALE";

/** DB ENUM('ADULT', 'YOUTH') */
export type ParticipantType = "ADULT" | "YOUTH";

/** DB ENUM('CARD', 'VIRTUAL_ACCOUNT'). 예약 화면에서 선택하는 결제수단 */
export type BookingPaymentMethod = "CARD" | "VIRTUAL_ACCOUNT";

/** 예약자 입력값. 입력 칸과 연결되므로 숫자도 문자열로 다룹니다. */
export type BookerInfo = {
  /** 필수. DB contactName VARCHAR(50) NOT NULL */
  name: string;
  /** 필수. 숫자만 10~11자리. DB contactPhone NOT NULL */
  phone: string;
  /** 선택. DB contactAge NULL */
  age: string;
  /** 선택. DB contactGender NULL */
  gender: Gender | "";
  /** 선택. ISO 국가 코드 2자리. DB contactCountryCode NULL */
  countryCode: string;
  /** 선택. DB contactRegion VARCHAR(50) NULL */
  region: string;
  /** 선택. DB contactEmail NULL */
  email: string;
  /** 선택. 최대 200자. DB requestNote VARCHAR(200) NULL */
  requestNote: string;
};

/** "회원 정보로 채우기"로 채우는 예약자 칸 (회원 정보에 나이·지역은 없음) */
export type MemberPrefill = Pick<BookerInfo, "name" | "phone" | "email" | "gender" | "countryCode">;

export type ParticipantInfo = {
  type: ParticipantType;
  /** 필수. DB name NOT NULL */
  name: string;
  /** 필수. DB age NOT NULL */
  age: string;
  /** 숙박형만 필수. DB gender NULL */
  gender: Gender | "";
  /** 선택. DB countryCode NULL */
  countryCode: string;
  /** 선택. 숫자만 10~11자리. DB phone NULL */
  phone: string;
  /** 선택. DB email NULL */
  email: string;
};

/** GET /api/v1/booking-terms 한 줄 (버전 번호는 백엔드가 보여 주지 않음) */
export type BookingTermsResponse = {
  bookingTermsUuid: string;
  code: "PRIVACY_REQUIRED" | "THIRD_PARTY_PROVISION" | "PRIVACY_OPTIONAL";
  title: string;
  content: string;
  required: boolean;
};

/** 예약 약관 화면용 모양 */
export type BookingTerm = {
  /** bookingTermsUuid. 예약 신청 때 동의한 약관으로 보냅니다. */
  id: string;
  code: BookingTermsResponse["code"];
  title: string;
  content: string;
  required: boolean;
};

/** 환불 규칙. 이용일 기준 며칠 전까지 몇 % 환불 */
export type RefundRule = {
  deadlineDaysBefore: number;
  refundRate: number;
};

/** 오른쪽 요약에 보여줄 예약 내용 (1단계에서 넘어온 값) */
export type BookingSelection = {
  /** 예약 신청에 보내는 프로그램·회차 UUID */
  programUuid: string;
  scheduleUuid: string;
  programName: string;
  templeName: string;
  category: string;
  image: string;
  scheduleLabel: string;
  stayLabel: string;
  /** 회차 시간 안내. 숙박형 "입실 14:00", 당일형 "10:00 – 12:30" */
  timeLabel: string;
  adultCount: number;
  youthCount: number;
  adultPrice: number;
  youthPrice: number;
  totalPrice: number;
  /** 1단계로 돌아가 날짜·인원을 바꾸는 주소 (선택값 유지) */
  editHref: string;
};

/** 예약 신청 참가자 한 명. POST /api/v1/bookings */
export type CreateBookingParticipant = {
  /** 대표 참가자. 한 명만 true */
  representative: boolean;
  name: string;
  age: number;
  gender?: Gender;
  countryCode?: string;
  phone?: string;
  email?: string;
  type: ParticipantType;
};

/** 예약 신청 요청. 금액은 보내지 않고 서버가 계산합니다. */
export type CreateBookingRequest = {
  programUuid: string;
  scheduleUuid: string;
  adultCount: number;
  youthCount: number;
  contactName: string;
  contactPhone: string;
  contactAge?: number;
  contactGender?: Gender;
  contactCountryCode?: string;
  contactRegion?: string;
  contactEmail?: string;
  requestNote?: string;
  participants: CreateBookingParticipant[];
  /** 동의한 약관 UUID (필수 약관은 모두 포함) */
  agreedTermsUuids: string[];
};

/** 예약 신청 응답 (201). 신청 직후 상태는 항상 결제대기(PENDING_PAYMENT)입니다. */
export type CreateBookingResponse = {
  bookingUuid: string;
  bookingNumber: string;
  status: string;
  totalPrice: number;
  /** 결제 기한 (기록 시각). 백엔드가 Z가 붙은 UTC로 바꾸기 전에는 화면에 보여 주지 않습니다. */
  paymentExpiresAt: string;
};

/** 예약 신청 결과 (Server Action → 화면) */
export type CreateBookingResult =
  { ok: true; bookingUuid: string } | { ok: false; message: string };
