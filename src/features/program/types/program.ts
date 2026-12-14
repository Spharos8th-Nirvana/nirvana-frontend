/** 프로그램 분류 코드 (12/10 5개로 교체). 템플스테이(TEMPLE_STAY)는 참가자 성별을 필수로 받습니다. */
export type ProgramCategoryCode =
  "TEMPLE_STAY" | "TEMPLE_FOOD" | "MINDFULNESS" | "SEON_MUDO" | "OTHER";

/* ---------- 백엔드 응답 (program-temple, booking-payment) ---------- */

/** GET /api/v1/programs 목록 한 줄 */
export type ProgramSummaryResponse = {
  programUuid: string;
  templeUuid: string;
  name: string;
  category: ProgramCategoryCode;
  adultPrice: number;
  youthPrice: number;
  /** 박수. 0이면 당일 */
  nights: number;
  /** 대표 사진 주소. 사진이 없으면 null */
  thumbnailUrl?: string | null;
};

/** 프로그램 상세의 사진 한 장 (sortOrder 순으로 옵니다) */
export type ProgramImageResponse = {
  mediaUuid: string;
  mediaUrl: string;
  /** 대표 사진이면 true */
  thumbnailed: boolean | null;
};

/** GET /api/v1/programs/{programUuid} */
export type ProgramDetailResponse = ProgramSummaryResponse & {
  description: string | null;
  /** 한 줄 소개 (사찰 입력, 선택). 없으면 null */
  summary?: string | null;
  languageSupport: boolean | null;
  rules: string | null;
  /** 준비물 (사찰 입력). 없으면 null */
  preparation?: string | null;
  /** 일정표. 일차 → 시작 시각 순으로 옵니다 */
  timetables?: ProgramTimetableResponse[] | null;
  images?: ProgramImageResponse[] | null;
};

/** 프로그램 상세의 일정표 한 줄. 시각은 한국 시각 "HH:mm" */
export type ProgramTimetableResponse = {
  dayNo: number;
  startTime: string | null;
  endTime: string | null;
  title: string;
  description?: string | null;
};

/** GET /api/v1/programs/{programUuid}/schedules 한 줄. 날짜·시각은 한국 현지 값 */
export type ProgramScheduleResponse = {
  scheduleUuid: string;
  /** YYYY-MM-DD */
  operationStartDate: string;
  operationEndDate: string;
  /** HH:mm */
  startTime: string;
  endTime: string;
  maxCapacity: number;
  status: "ACTIVE" | "SUSPENDED" | "INACTIVE";
};

/** GET /api/v1/bookings/availability 한 줄 (예약 서비스). scheduleUuid로 회차와 합칩니다. */
export type ScheduleAvailabilityResponse = {
  scheduleUuid: string;
  startDate: string;
  capacity: number;
  remainingSeats: number;
};

/* ---------- 화면에서 쓰는 모양 ---------- */

/**
 * 하루 일정표 한 줄 (운영자 입력). API에 아직 없어 빈 목록으로 둡니다.
 * - 시각이 정해진 일정: startTime(+ endTime)
 * - 하루 여러 회차인 당일형: startTime 없이 durationMinutes
 */
export type ProgramTimetableItem = {
  /** 몇째 날 (1부터) */
  dayNo: number;
  /** 같은 날 안에서의 순서 */
  sortOrder: number;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  activity: string;
};

/** 프로그램 목록 한 번 불러오기 결과 (무한 스크롤) */
export type ProgramListResult =
  | {
      ok: true;
      programs: Program[];
      /** 로그인한 사람이 찜한 프로그램 uuid (이번에 불러온 것 중) */
      favoriteProgramUuids: string[];
      /** 다음 묶음 위치. 끝이면 null */
      nextCursor: string | null;
      /** 남은 자리를 확인하지 못해 인원 조건을 반영하지 못한 프로그램이 있으면 true */
      peopleFilterUnavailable: boolean;
    }
  | { ok: false; message: string };

/** 프로그램 화면용 모양. API에 없는 칸은 빈 값입니다. (utils/program-mapper.ts) */
export type Program = {
  /** programUuid */
  id: string;
  /** templeUuid */
  templeId: string;
  /** 사찰 API의 지역 코드 */
  templeRegionCode: string;
  /** 화면 표시용 분류 이름 (예: 숙박형) */
  category: string;
  categoryCode: ProgramCategoryCode;
  /** 사찰 이름 */
  temple: string;
  name: string;
  adultPrice: number;
  youthPrice: number;
  /** 청소년 참여 허용. API에 없어 기본값 true */
  youthAllowed: boolean;
  nights: number;
  /** 대표 사진. 등록된 사진이 없으면 기본 사진 */
  image: string;
  /** 상세 사진 (대표 사진 먼저). 상세 응답이 아니거나 사진이 없으면 빈 목록 (사진 칸이 숨겨짐) */
  gallery: string[];
  languageSupport: boolean;
  date: string;
  summary: string;
  contactEmail: string;
  templeAddress: string;
  templePhone: string;
  description: string;
  rules: string;
  preparation: string;
  timetable: ProgramTimetableItem[];
};

/** 회차 화면용 모양 (회차 API + 남은 자리 API) */
export type ProgramSchedule = {
  /** scheduleUuid */
  id: string;
  /** 입실일 (YYYY-MM-DD) */
  operationStartDate: string;
  /** 퇴실일 (YYYY-MM-DD) */
  operationEndDate: string;
  /** HH:mm */
  startTime: string;
  endTime: string;
  capacity: number;
  /** 정원 − 남은 자리 */
  reservedCount: number;
  bookable: boolean;
};
