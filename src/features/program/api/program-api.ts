import "server-only";

import { unstable_cache } from "next/cache";
import { isNotFoundError, serverApiCursorAll, serverApiData, type CursorResponse, type PageResponse } from "@/lib/api/api-response";
import { getTemple } from "@/features/temple/api/temple-api";
import type {
  Program,
  ProgramCategoryCode,
  ProgramDetailResponse,
  ProgramSchedule,
  ProgramScheduleResponse,
  ProgramSummaryResponse,
  ScheduleAvailabilityResponse,
} from "@/features/program/types/program";
import { toProgram, toProgramSchedules } from "@/features/program/utils/program-mapper";

/** 남은 자리 조회 기간(일). 백엔드 최대 3개월보다 항상 짧도록 89일로 둡니다. */
const AVAILABILITY_DAYS = 89;

/** 한국 날짜 "YYYY-MM-DD" (서버 시간대와 상관없이) */
function formatKoreanDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(date);
}

/** 한국 시각 "HH:mm" (서버 시간대와 상관없이) */
function formatKoreanTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** 프로그램 목록을 한 번에 받는 개수 (백엔드 최대 100개) */
const PROGRAM_PAGE_SIZE = 100;
/** 프로그램 목록을 이어 받는 최대 횟수 (1,000개까지) */
const PROGRAM_MAX_REQUESTS = 10;

/**
 * 판매 중 프로그램 전체 목록을 서버에 저장해 두는 시간(초).
 * 전체 목록은 100개씩 차례로 이어 받아야 해서(앞 묶음을 받아야 다음을 요청) 여러 번 기다립니다.
 * 이 시간 동안은 저장해 둔 목록을 다시 쓰므로, 운영자가 프로그램을 바꾸면 홈·사찰 찾기의
 * 체험 수·인기 체험에 최대 이 시간만큼 늦게 반영됩니다. (프로그램 찾기·상세는 바로 반영)
 */
const PROGRAM_LIST_CACHE_SECONDS = 60;

/**
 * 판매 중 프로그램을 nextCursor로 끝까지 이어 받아 중복 없이 합칩니다. (받은 순서 유지)
 * complete: 한도 안에서 목록 끝까지 받았을 때 true
 * 로그인과 상관없는 공개 목록이라 토큰 없이 받아 저장해 둡니다. (사람마다 다른 값이 섞이지 않음)
 */
const getAllProgramPages = unstable_cache(
  async (
    templeUuid?: string,
  ): Promise<{ programs: ProgramSummaryResponse[]; complete: boolean }> => {
    const query = new URLSearchParams({ size: String(PROGRAM_PAGE_SIZE) });
    if (templeUuid) {
      query.set("templeUuid", templeUuid);
    }
    const { items, complete } = await serverApiCursorAll<ProgramSummaryResponse>(
      "/api/v1/programs",
      query,
      PROGRAM_MAX_REQUESTS,
      { auth: false },
    );

    // 묶음 사이에 같은 프로그램이 겹쳐 와도 한 번만 넣습니다.
    const programs = new Map<string, ProgramSummaryResponse>();
    for (const program of items) {
      programs.set(program.programUuid, program);
    }
    return { programs: [...programs.values()], complete };
  },
  ["program-all-pages"],
  { revalidate: PROGRAM_LIST_CACHE_SECONDS },
);

/** 무한 스크롤 목록에서 백엔드가 거르는 조건 (값이 없으면 조건 없음) */
export type ProgramBatchConditions = {
  keyword?: string;
  category?: ProgramCategoryCode;
  /** 시·도 코드 1개 */
  region?: string;
  /** 그날 입실하는 회차가 있는 프로그램 (YYYY-MM-DD) */
  date?: string;
  languageSupport?: boolean;
  minPrice?: number;
  maxPrice?: number;
};

/**
 * 판매 중 프로그램 한 묶음 (최신 등록순). 첫 묶음은 cursor 없이, 다음은 받은 nextCursor로 부릅니다.
 * 조건이 바뀌면 이전 cursor를 쓰면 안 됩니다.
 */
export async function getProgramBatch(
  conditions: ProgramBatchConditions,
  size: number,
  cursor: string | null,
): Promise<CursorResponse<ProgramSummaryResponse>> {
  const query = new URLSearchParams({ size: String(size) });
  for (const [key, value] of Object.entries(conditions)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }
  if (cursor) {
    query.set("cursor", cursor);
  }
  return serverApiData<CursorResponse<ProgramSummaryResponse>>(`/api/v1/programs?${query.toString()}`);
}

/** 프로그램 목록 (판매 중, 끝까지). templeUuid를 주면 그 사찰 것만 */
export async function getPrograms(templeUuid?: string): Promise<ProgramSummaryResponse[]> {
  const { programs } = await getAllProgramPages(templeUuid);
  return programs;
}

/** 사찰 한 곳의 판매 중 프로그램 요약 */
export type TempleProgramStats = {
  count: number;
  /** 진행 중인 체험 종류 (중복 없이) */
  categories: ProgramCategoryCode[];
};

/**
 * 사찰별 판매 중 프로그램 수와 체험 종류 ({ templeUuid: 요약 }).
 * 1,000개를 넘어 끝까지 받지 못하면 null (틀린 숫자·종류를 보여 주지 않기 위해)
 */
export async function getProgramStatsByTemple(): Promise<Record<string, TempleProgramStats> | null> {
  const { programs, complete } = await getAllProgramPages();
  if (!complete) {
    return null;
  }

  const stats: Record<string, TempleProgramStats> = {};
  for (const program of programs) {
    const temple = (stats[program.templeUuid] ??= { count: 0, categories: [] });
    temple.count += 1;
    if (!temple.categories.includes(program.category)) {
      temple.categories.push(program.category);
    }
  }
  return stats;
}

/** 프로그램 상세. 없거나 판매 중이 아니면 null */
async function getProgram(programUuid: string): Promise<ProgramDetailResponse | null> {
  try {
    return await serverApiData<ProgramDetailResponse>(
      `/api/v1/programs/${encodeURIComponent(programUuid)}`,
    );
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

/**
 * 이미 시작한 회차인지 (한국 시간 기준, 시작 시각이 되면 시작한 것으로 봅니다).
 * 예약 서버는 회차 시각을 모르므로 화면과 예약 신청 단계에서 먼저 막습니다. 최종 판단은 백엔드입니다.
 */
function hasScheduleStarted(schedule: ProgramScheduleResponse, now: Date): boolean {
  const today = formatKoreanDate(now);
  if (schedule.operationStartDate !== today) {
    return schedule.operationStartDate < today;
  }
  return schedule.startTime.slice(0, 5) <= formatKoreanTime(now);
}

/** 백엔드가 주는 오늘부터의 회차 (최대 100개, 시작일 순) */
async function getAllProgramSchedules(programUuid: string): Promise<ProgramScheduleResponse[]> {
  const page = await serverApiData<PageResponse<ProgramScheduleResponse>>(
    `/api/v1/programs/${encodeURIComponent(programUuid)}/schedules?size=100`,
  );
  return page.content;
}

/** 아직 시작하지 않은 회차 (오늘 이미 시작한 회차는 뺍니다) */
async function getProgramSchedules(programUuid: string): Promise<ProgramScheduleResponse[]> {
  const now = new Date();
  const schedules = await getAllProgramSchedules(programUuid);
  return schedules.filter((schedule) => !hasScheduleStarted(schedule, now));
}

/**
 * 예약 신청 직전 확인용: 이 회차가 이미 시작했으면 true.
 * 회차를 찾지 못하면 false (예약 가능 여부는 백엔드가 판단)
 */
export async function isProgramScheduleStarted(programUuid: string, scheduleUuid: string): Promise<boolean> {
  const schedule = (await getAllProgramSchedules(programUuid)).find(
    (item) => item.scheduleUuid === scheduleUuid,
  );
  return schedule ? hasScheduleStarted(schedule, new Date()) : false;
}

/** 목록의 날짜·인원 검색용 회차 정보. 잔여석 조회는 선택적으로 시도합니다. */
export async function getProgramSchedulesForSearch(
  programUuid: string,
  includeAvailability: boolean,
  selectedDate?: string,
): Promise<{
  schedules: ProgramScheduleResponse[];
  availability: ScheduleAvailabilityResponse[] | null;
}> {
  const schedules = await getProgramSchedules(programUuid);
  if (!includeAvailability) {
    return { schedules, availability: null };
  }

  const availability = await getScheduleAvailability(
    programUuid,
    selectedDate ? { from: selectedDate, to: selectedDate } : undefined,
  ).catch(() => null);
  return { schedules, availability };
}

/** 회차별 남은 자리 (예약 서비스, 로그인 필요 없음) */
async function getScheduleAvailability(
  programUuid: string,
  dateRange?: { from: string; to: string },
): Promise<ScheduleAvailabilityResponse[]> {
  const today = new Date();
  const query = new URLSearchParams({
    programUuid,
    from: dateRange?.from ?? formatKoreanDate(today),
    to: dateRange?.to ?? formatKoreanDate(new Date(today.getTime() + AVAILABILITY_DAYS * 24 * 60 * 60 * 1000)),
  });

  return serverApiData<ScheduleAvailabilityResponse[]>(
    `/api/v1/bookings/availability?${query.toString()}`,
  );
}

/**
 * 프로그램 상세·예약 화면용: 프로그램 + 사찰(이름·주소·전화) + 회차(남은 자리 포함).
 * 프로그램이 없으면 null
 */
export async function getProgramDetail(
  programUuid: string,
): Promise<{ program: Program; schedules: ProgramSchedule[] } | null> {
  const program = await getProgram(programUuid);
  if (!program) {
    return null;
  }

  const [temple, schedules, availability] = await Promise.all([
    getTemple(program.templeUuid),
    getProgramSchedules(programUuid),
    // Gateway가 로그인 없는 요청을 막을 수 있어(401), 실패하면 "남은 자리 정보 없음"으로 처리합니다.
    getScheduleAvailability(programUuid).catch(() => []),
  ]);

  return {
    program: toProgram(program, temple ?? undefined),
    schedules: toProgramSchedules(schedules, availability),
  };
}
