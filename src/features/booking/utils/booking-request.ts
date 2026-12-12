import type {
  BookerInfo,
  BookingSelection,
  CreateBookingRequest,
  ParticipantInfo,
} from "../types/booking";
import { toPhoneDigits } from "./validate-booking";

/** 빈 칸은 보내지 않습니다. (백엔드 선택 항목은 null로 저장) */
function optional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function optionalNumber(value: string): number | undefined {
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}

/**
 * 화면 입력값 → 예약 신청 요청 (POST /api/v1/bookings).
 * participants는 "예약자와 같음"이 반영된 목록을 받습니다. 첫 번째 참가자를 대표 참가자로 보냅니다.
 * 금액은 보내지 않습니다. 백엔드가 가격 사본으로 계산합니다.
 */
export function toCreateBookingRequest(params: {
  selection: BookingSelection;
  booker: BookerInfo;
  participants: ParticipantInfo[];
  agreedTermIds: string[];
}): CreateBookingRequest {
  const { selection, booker, participants, agreedTermIds } = params;

  return {
    programUuid: selection.programUuid,
    scheduleUuid: selection.scheduleUuid,
    adultCount: selection.adultCount,
    youthCount: selection.youthCount,
    contactName: booker.name.trim(),
    contactPhone: toPhoneDigits(booker.phone),
    contactAge: optionalNumber(booker.age),
    contactGender: booker.gender || undefined,
    contactCountryCode: optional(booker.countryCode),
    contactRegion: optional(booker.region),
    contactEmail: optional(booker.email),
    requestNote: optional(booker.requestNote),
    participants: participants.map((participant, index) => ({
      representative: index === 0,
      name: participant.name.trim(),
      age: Number(participant.age.trim()),
      gender: participant.gender || undefined,
      countryCode: optional(participant.countryCode),
      phone: optional(toPhoneDigits(participant.phone)),
      email: optional(participant.email),
      type: participant.type,
    })),
    agreedTermsUuids: agreedTermIds,
  };
}
