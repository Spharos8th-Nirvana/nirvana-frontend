import "server-only";

import { serverApiData } from "@/lib/api/api-response";
import type { BookingTerm, BookingTermsResponse } from "@/features/booking/types/booking";

/**
 * 지금 적용 중인 예약 약관 (로그인 필요 없음).
 * 같은 항목이면 프로그램 약관이 공통 약관보다 우선합니다. (백엔드가 골라서 줌)
 */
export async function getBookingTerms(programUuid: string): Promise<BookingTerm[]> {
  const query = new URLSearchParams({ programUuid });
  const terms = await serverApiData<BookingTermsResponse[]>(
    `/api/v1/booking-terms?${query.toString()}`,
  );

  return terms.map((term) => ({
    id: term.bookingTermsUuid,
    code: term.code,
    title: term.title,
    content: term.content,
    required: term.required,
  }));
}
