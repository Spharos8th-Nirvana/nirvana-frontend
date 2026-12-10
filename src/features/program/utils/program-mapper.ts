import type {
  Program,
  ProgramCategoryCode,
  ProgramDetailResponse,
  ProgramSchedule,
  ProgramScheduleResponse,
  ProgramSummaryResponse,
  ScheduleAvailabilityResponse,
} from "@/features/program/types/program";

/** 분류 코드 → 화면 이름 (백엔드 ProgramCategory 주석 기준) */
export const PROGRAM_CATEGORY_LABELS: Record<ProgramCategoryCode, string> = {
  TEMPLE_STAY: "템플스테이",
  TEMPLE_FOOD: "사찰음식",
  MINDFULNESS: "마음챙김",
  SEON_MUDO: "선무도",
  OTHER: "그 밖의 수행",
};

/** 사진 API가 생기기 전까지 쓰는 기본 사진 (next.config.ts에 허용된 주소) */
export const DEFAULT_PROGRAM_IMAGE = "https://images.unsplash.com/photo-1519681393784-d120267933ba";

/** 프로그램 화면에 쓰는 사찰 정보 (사찰 목록·상세 응답 모두 넣을 수 있음) */
type ProgramTemple = {
  name: string;
  region?: string;
  address?: string;
  addressDetail?: string | null;
  contactNumber?: string | null;
};

/** 프로그램 응답(목록 또는 상세) + 사찰 정보 → 화면 모양 */
export function toProgram(
  program: ProgramSummaryResponse | ProgramDetailResponse,
  temple?: ProgramTemple,
): Program {
  const detail = "description" in program ? program : undefined;

  return {
    id: program.programUuid,
    templeId: program.templeUuid,
    category: PROGRAM_CATEGORY_LABELS[program.category] ?? program.category,
    categoryCode: program.category,
    templeRegionCode: temple?.region ?? "",
    temple: temple?.name ?? "",
    name: program.name,
    adultPrice: program.adultPrice,
    youthPrice: program.youthPrice,
    youthAllowed: true,
    nights: program.nights,
    image: DEFAULT_PROGRAM_IMAGE,
    gallery: [],
    languageSupport: detail?.languageSupport ?? false,
    date: "",
    summary: "",
    contactEmail: "",
    templeAddress: [temple?.address, temple?.addressDetail].filter(Boolean).join(" "),
    templePhone: temple?.contactNumber ?? "",
    description: detail?.description ?? "",
    rules: detail?.rules ?? "",
    preparation: "",
    timetable: [],
  };
}

/**
 * 회차 + 남은 자리 → 화면 모양.
 * 남은 자리 정보가 없는 회차(조회 기간 밖 등)는 예약할 수 없게 표시합니다.
 */
export function toProgramSchedules(
  schedules: ProgramScheduleResponse[],
  availability: ScheduleAvailabilityResponse[],
): ProgramSchedule[] {
  const seatsBySchedule = new Map(availability.map((item) => [item.scheduleUuid, item]));

  return schedules.map((schedule) => {
    const seats = seatsBySchedule.get(schedule.scheduleUuid);
    const capacity = seats?.capacity ?? schedule.maxCapacity;

    return {
      id: schedule.scheduleUuid,
      operationStartDate: schedule.operationStartDate,
      operationEndDate: schedule.operationEndDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      capacity,
      reservedCount: seats ? capacity - seats.remainingSeats : capacity,
      bookable: schedule.status === "ACTIVE" && seats !== undefined,
    };
  });
}
