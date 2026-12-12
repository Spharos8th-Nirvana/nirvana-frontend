import "server-only";

import { isNotFoundError, serverApiData, type PageResponse } from "@/lib/api/api-response";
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

/** 프로그램 목록 한 페이지 크기 (백엔드 최대 100개) */
const PROGRAM_PAGE_SIZE = 100;
/** 프로그램 목록을 받는 최대 페이지 수 (1,000개까지) */
const PROGRAM_MAX_PAGES = 10;

/**
 * 판매 중 프로그램을 모든 페이지에서 받아 중복 없이 합칩니다. (받은 순서 유지)
 * 첫 페이지로 전체 페이지 수를 알고, 남은 페이지는 한꺼번에 받습니다.
 * complete: 페이지 수가 한도 안이고 전체 개수와 맞을 때 true
 */
async function getAllProgramPages(
  templeUuid?: string,
): Promise<{ programs: ProgramSummaryResponse[]; complete: boolean }> {
  const fetchPage = (page: number) => {
    const query = new URLSearchParams({ size: String(PROGRAM_PAGE_SIZE), page: String(page) });
    if (templeUuid) {
      query.set("templeUuid", templeUuid);
    }
    return serverApiData<PageResponse<ProgramSummaryResponse>>(`/api/v1/programs?${query.toString()}`);
  };

  const first = await fetchPage(0);
  const pageCount = Math.min(first.totalPages, PROGRAM_MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => fetchPage(index + 1)),
  );

  // 페이지 사이에 같은 프로그램이 겹쳐 와도 한 번만 넣습니다.
  const programs = new Map<string, ProgramSummaryResponse>();
  for (const page of [first, ...rest]) {
    for (const program of page.content) {
      programs.set(program.programUuid, program);
    }
  }
  return {
    programs: [...programs.values()],
    complete: first.totalPages <= PROGRAM_MAX_PAGES && programs.size === first.totalElements,
  };
}

/** 프로그램 목록 (판매 중, 모든 페이지). templeUuid를 주면 그 사찰 것만 */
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
 * 페이지가 너무 많거나(1,000개 초과), 받는 사이 목록이 바뀌어 전체 개수와 맞지 않으면 null (틀린 숫자·종류를 보여 주지 않기 위해)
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

/** 언어 안내 필터용 프로그램 상세 정보. 상세 응답의 확정된 필드를 사용합니다. */
export async function getProgramLanguageSupport(programUuid: string): Promise<boolean> {
  const program = await getProgram(programUuid);
  return program?.languageSupport === true;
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
