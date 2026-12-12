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

/** 프로그램 목록 (판매 중, 최대 100개). templeUuid를 주면 그 사찰 것만 */
export async function getPrograms(templeUuid?: string): Promise<ProgramSummaryResponse[]> {
  const query = new URLSearchParams({ size: "100" });
  if (templeUuid) {
    query.set("templeUuid", templeUuid);
  }

  const page = await serverApiData<PageResponse<ProgramSummaryResponse>>(
    `/api/v1/programs?${query.toString()}`,
  );
  return page.content;
}

/** 사찰 한 곳의 판매 중 프로그램 요약 */
export type TempleProgramStats = {
  count: number;
  /** 진행 중인 체험 종류 (중복 없이) */
  categories: ProgramCategoryCode[];
};

/** 체험 요약용 한 페이지 크기 (백엔드 최대 100개) */
const STATS_PAGE_SIZE = 100;
/** 체험 요약용으로 받는 최대 페이지 수. 넘으면(1,000개 초과) 요약을 숨깁니다. */
const STATS_MAX_PAGES = 10;

/**
 * 사찰별 판매 중 프로그램 수와 체험 종류 ({ templeUuid: 요약 }).
 * 첫 페이지로 전체 개수를 알고, 남은 페이지는 한꺼번에 받아 합칩니다.
 * 페이지가 너무 많거나, 받는 사이 목록이 바뀌어 전체 개수와 맞지 않으면 null (틀린 숫자·종류를 보여 주지 않기 위해)
 */
export async function getProgramStatsByTemple(): Promise<Record<string, TempleProgramStats> | null> {
  const fetchPage = (page: number) =>
    serverApiData<PageResponse<ProgramSummaryResponse>>(
      `/api/v1/programs?size=${STATS_PAGE_SIZE}&page=${page}`,
    );

  const first = await fetchPage(0);
  if (first.totalPages > STATS_MAX_PAGES) {
    return null;
  }
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) => fetchPage(index + 1)),
  );

  // 페이지 사이에 같은 프로그램이 겹쳐 와도 한 번만 셉니다.
  const programs = new Map<string, ProgramSummaryResponse>();
  for (const page of [first, ...rest]) {
    for (const program of page.content) {
      programs.set(program.programUuid, program);
    }
  }
  if (programs.size !== first.totalElements) {
    return null;
  }

  const stats: Record<string, TempleProgramStats> = {};
  for (const program of programs.values()) {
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

/** 오늘부터 열려 있는 회차 (최대 100개, 시작일 순) */
async function getProgramSchedules(programUuid: string): Promise<ProgramScheduleResponse[]> {
  const page = await serverApiData<PageResponse<ProgramScheduleResponse>>(
    `/api/v1/programs/${encodeURIComponent(programUuid)}/schedules?size=100`,
  );
  return page.content;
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
