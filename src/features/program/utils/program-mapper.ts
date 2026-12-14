import type {
  Program,
  ProgramCategoryCode,
  ProgramDetailResponse,
  ProgramSchedule,
  ProgramScheduleResponse,
  ProgramSummaryResponse,
  ProgramTimetableItem,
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

/** 등록된 사진이 없을 때 쓰는 기본 사진 (next.config.ts에 허용된 주소) */
export const DEFAULT_PROGRAM_IMAGE = "https://images.unsplash.com/photo-1519681393784-d120267933ba";

const isImageUrl = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("https://");

/** 상세 사진 목록: 대표 사진을 맨 앞에, 나머지는 백엔드 순서(sortOrder) 그대로 */
function toGallery(detail?: ProgramDetailResponse): string[] {
  const images = (detail?.images ?? []).filter((image) => isImageUrl(image?.mediaUrl));
  const representative = images.filter((image) => image.thumbnailed === true);
  const others = images.filter((image) => image.thumbnailed !== true);
  return [...representative, ...others].map((image) => image.mediaUrl);
}

/** 상세 일정표 → 화면 모양. 같은 날 안의 순서는 백엔드가 보낸 순서(시작 시각 순) 그대로 */
function toTimetable(detail?: ProgramDetailResponse): ProgramTimetableItem[] {
  const rows = (detail?.timetables ?? []).filter((row) => row?.title?.trim());
  return rows.map((row, index) => ({
    dayNo: row.dayNo,
    sortOrder: index,
    startTime: row.startTime ?? undefined,
    endTime: row.endTime ?? undefined,
    activity: row.title.trim(),
  }));
}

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
  const gallery = toGallery(detail);
  const image =
    gallery[0] ?? (isImageUrl(program.thumbnailUrl) ? program.thumbnailUrl : DEFAULT_PROGRAM_IMAGE);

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
    image,
    gallery,
    languageSupport: detail?.languageSupport ?? false,
    date: "",
    summary: detail?.summary?.trim() ?? "",
    contactEmail: "",
    templeAddress: [temple?.address, temple?.addressDetail].filter(Boolean).join(" "),
    templePhone: temple?.contactNumber ?? "",
    description: detail?.description ?? "",
    rules: detail?.rules ?? "",
    preparation: detail?.preparation?.trim() ?? "",
    timetable: toTimetable(detail),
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
