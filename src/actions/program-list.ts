"use server";

import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getProgramBatch, getProgramSchedulesForSearch } from "@/features/program/api/program-api";
import type { Program, ProgramListResult } from "@/features/program/types/program";
import {
  MAX_PEOPLE,
  categoryOptions,
  PRICE_MAX,
  regionGroupOptions,
  regionNamesByGroup,
  scheduleOptions,
  toPriceRange,
  type ProgramListFilters,
} from "@/features/program/utils/filter-options";
import { toProgram } from "@/features/program/utils/program-mapper";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import { ApiError } from "@/lib/api/server-api-client";

/** 백엔드에서 한 번에 받는 개수 */
const BATCH_SIZE = 20;
/** 화면에서 거른 결과가 이 개수보다 적으면 다음 묶음을 이어 받습니다. */
const MIN_RESULTS = 12;
/** 한 번 불러올 때 이어 받는 최대 묶음 수 (조건에 맞는 게 드물어도 너무 오래 걸리지 않게) */
const MAX_BATCHES = 5;
/** 남은 자리 확인을 동시에 보내는 최대 개수 */
const AVAILABILITY_CONCURRENCY = 5;

const filtersSchema = z
  .object({
    keyword: z.string().max(50),
    date: z.union([z.literal(""), z.iso.date()]),
    people: z.number().int().min(0).max(MAX_PEOPLE),
    nights: z.enum(scheduleOptions.map((option) => option.value)),
    categories: z
      .array(z.enum(categoryOptions.map((option) => option.value)))
      .max(categoryOptions.length),
    regions: z.array(z.enum(regionGroupOptions)).max(regionGroupOptions.length),
    languageOnly: z.boolean(),
    minPrice: z.number().int().min(0).max(PRICE_MAX),
    maxPrice: z.number().int().min(0).max(PRICE_MAX),
  })
  .refine((filters) => filters.minPrice <= filters.maxPrice);

const cursorSchema = z.string().min(1).max(500).nullable();

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (nextIndex < items.length) {
        const index = nextIndex++;
        results[index] = await mapper(items[index]);
      }
    }),
  );
  return results;
}

/**
 * 받은 묶음에서 백엔드가 거르지 못하는 조건을 거릅니다.
 * (체험 종류·지역 여러 개, 1박/당일, 인원)
 */
async function filterBatch(
  programs: Program[],
  filters: ProgramListFilters,
  regionCodes: Set<string>,
): Promise<{ programs: Program[]; peopleFilterUnavailable: boolean }> {
  const matched = programs.filter(
    (program) =>
      (!filters.categories.length || filters.categories.includes(program.categoryCode)) &&
      (!filters.regions.length || regionCodes.has(program.templeRegionCode)) &&
      (!filters.nights ||
        (filters.nights === "0" ? program.nights === 0 : program.nights >= Number(filters.nights))),
  );
  if (filters.people <= 0) {
    return { programs: matched, peopleFilterUnavailable: false };
  }

  // 남은 자리는 예약 서비스에만 있어서 프로그램마다 확인합니다.
  const checks = await mapWithConcurrency(matched, AVAILABILITY_CONCURRENCY, async (program) => {
    const { schedules, availability } = await getProgramSchedulesForSearch(
      program.id,
      true,
      filters.date || undefined,
    );
    const openSchedules = schedules.filter(
      (schedule) =>
        schedule.status === "ACTIVE" &&
        (!filters.date || schedule.operationStartDate === filters.date),
    );
    if (!openSchedules.length) return { matches: false, unavailable: false };
    if (!availability) return { matches: true, unavailable: true };
    return {
      matches: openSchedules.some((schedule) =>
        availability.some(
          (item) =>
            item.scheduleUuid === schedule.scheduleUuid && item.remainingSeats >= filters.people,
        ),
      ),
      unavailable: false,
    };
  });

  return {
    programs: matched.filter((_, index) => checks[index].matches),
    peopleFilterUnavailable: checks.some((check) => check.unavailable),
  };
}

async function searchPrograms(
  filters: ProgramListFilters,
  cursor: string | null,
): Promise<Extract<ProgramListResult, { ok: true }>> {
  const [temples, regions] = await Promise.all([getTemples(), getRegions()]);
  const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));
  const regionCodes = new Set(
    regions
      .filter((region) =>
        filters.regions.some((group) => regionNamesByGroup[group].includes(region.name)),
      )
      .map((region) => region.code),
  );

  // 백엔드가 거를 수 있는 조건은 백엔드에 맡깁니다. (종류·지역은 하나일 때만)
  const conditions = {
    keyword: filters.keyword || undefined,
    category: filters.categories.length === 1 ? filters.categories[0] : undefined,
    region: regionCodes.size === 1 ? [...regionCodes][0] : undefined,
    date: filters.date || undefined,
    languageSupport: filters.languageOnly || undefined,
    ...toPriceRange(filters),
  };

  const programs: Program[] = [];
  let peopleFilterUnavailable = false;
  let nextCursor = cursor;
  for (let batchIndex = 0; batchIndex < MAX_BATCHES; batchIndex += 1) {
    const batch = await getProgramBatch(conditions, BATCH_SIZE, nextCursor);
    const result = await filterBatch(
      batch.content.map((program) => toProgram(program, templeByUuid.get(program.templeUuid))),
      filters,
      regionCodes,
    );
    programs.push(...result.programs);
    peopleFilterUnavailable ||= result.peopleFilterUnavailable;
    nextCursor = batch.hasNext && batch.nextCursor ? batch.nextCursor : null;
    if (!nextCursor || programs.length >= MIN_RESULTS) {
      break;
    }
  }

  // 로그인했으면 하트 상태를 함께 줍니다. (못 불러오면 모두 빈 하트)
  const favoriteProgramUuids = await getFavoritedUuids(
    "PROGRAM",
    programs.map((program) => program.id),
  );
  return { ok: true, programs, favoriteProgramUuids, nextCursor, peopleFilterUnavailable };
}

/**
 * 프로그램 목록을 한 번 불러옵니다. (첫 화면은 cursor 없이, 스크롤하면 받은 nextCursor로)
 * 로그인 필요 없음. 외부에서 직접 부를 수 있는 입구라서 입력을 다시 확인합니다.
 */
export async function searchProgramsAction(
  filters: unknown,
  cursor: unknown,
): Promise<ProgramListResult> {
  const parsedFilters = filtersSchema.safeParse(filters);
  const parsedCursor = cursorSchema.safeParse(cursor);
  if (!parsedFilters.success || !parsedCursor.success) {
    return { ok: false, message: (await getTranslations("Programs.list"))("invalidFilters") };
  }

  try {
    return await searchPrograms(parsedFilters.data, parsedCursor.data);
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소·검색어는 남기지 않음)
    console.error(
      "[program] 프로그램 목록을 불러오지 못했습니다.",
      error instanceof ApiError
        ? { status: error.status, code: error.code }
        : { name: (error as Error)?.name },
    );
    return { ok: false, message: (await getTranslations("Programs.list"))("loadError") };
  }
}
