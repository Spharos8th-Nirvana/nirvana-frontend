import "server-only";

import { serverApiData } from "@/lib/api/api-response";
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  CreateBookingRequest,
  CreateBookingResponse,
  RefundRule,
} from "@/features/booking/types/booking";

/**
 * 예약 API (서버에서만 부름, 로그인 필요). 로그인 토큰은 serverApiRequest가 쿠키에서 꺼내 붙입니다.
 * 좌석 차감, 금액 계산, 필수 약관 확인은 백엔드가 합니다.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
};

/**
 * 예약 신청 → 결제대기 예약. 같은 Idempotency-Key로 다시 보내면 처음 만든 예약을 돌려줍니다.
 * 결제 기한은 신청 3시간 뒤이고, 그동안 같은 회차에 새 예약을 만들 수 없습니다.
 */
export async function createBooking(
  request: CreateBookingRequest,
  idempotencyKey: string,
): Promise<CreateBookingResponse> {
  const response = await serverApiRequest<ApiResponse<CreateBookingResponse>>("/api/v1/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(request),
  });
  return response.data;
}

/** 예약 정보 확인 응답 중 화면에서 쓰는 칸 (GET /api/v1/bookings/quote) */
type BookingQuoteResponse = {
  refundRules: RefundRule[] | null;
};

/**
 * 고른 회차·인원의 취소·환불 규정. 예약 정보 확인 API는 로그인 없이 부를 수 있고 좌석을 차감하지 않습니다.
 * 규정이 없으면 빈 목록입니다.
 */
export async function getBookingRefundRules(selection: {
  programUuid: string;
  scheduleUuid: string;
  adultCount: number;
  youthCount: number;
}): Promise<RefundRule[]> {
  const query = new URLSearchParams({
    programUuid: selection.programUuid,
    scheduleUuid: selection.scheduleUuid,
    adultCount: String(selection.adultCount),
    youthCount: String(selection.youthCount),
  });
  const quote = await serverApiData<BookingQuoteResponse>(
    `/api/v1/bookings/quote?${query.toString()}`,
  );
  return quote.refundRules ?? [];
}

/** 예약 신청 실패 → 화면 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
export function getCreateBookingErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "SCHEDULE_SEATS_INSUFFICIENT":
        return "남은 자리가 부족해요. 날짜나 인원을 다시 선택해 주세요.";
      case "SCHEDULE_NOT_BOOKABLE":
      case "SCHEDULE_NOT_FOUND":
        return "지금은 예약할 수 없는 일정이에요. 다른 날짜를 선택해 주세요.";
      case "SCHEDULE_LOCK_FAILED":
        return "예약 요청이 몰려 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
      case "DUPLICATE_PENDING_BOOKING":
        return "이 일정에 결제를 기다리는 예약이 이미 있어요. 결제 기한(신청 후 3시간)이 지나면 다시 예약할 수 있어요.";
      case "REQUIRED_TERMS_NOT_AGREED":
      case "TERMS_NOT_FOUND":
        return "약관이 바뀌었을 수 있어요. 화면을 새로 고침한 뒤 다시 동의해 주세요.";
      case "PARTICIPANT_GENDER_REQUIRED":
        return "숙박형 체험은 참가자 성별을 모두 입력해 주세요.";
      case "BOOKING_POLICY_UNAVAILABLE":
        return "취소·환불 규정을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
      case "VALIDATION_FAILED":
        return "입력한 예약 정보를 다시 확인해 주세요.";
    }
    if (error.status === 401) return "로그인이 필요해요. 로그인한 뒤 다시 예약해 주세요.";
    if (error.status === 403) return "일반 회원만 예약할 수 있어요.";
    return "예약을 신청하지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
  return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
}
