import type { getProgramStatsByTemple } from "@/features/program/api/program-api";
import type { ProgramCategoryCode } from "@/features/program/types/program";
import { PROGRAM_CATEGORY_LABELS } from "@/features/program/utils/program-mapper";

type ProgramStats = Awaited<ReturnType<typeof getProgramStatsByTemple>>;

/** 사찰 카드에 보여 줄 체험 수와 종류 이름 */
export type TempleProgramSummary = {
  /** 체험 수. 체험 목록을 못 불러왔으면 null (카드에서 그 줄을 숨김) */
  count: number | null;
  /** 체험 종류 이름 (예: "템플스테이"). 사찰마다 같은 순서 */
  categories: string[];
};

// 템플스테이 → 사찰음식 → 마음챙김 → 선무도 → 그 밖의 수행 순서
const CATEGORY_ORDER = Object.keys(PROGRAM_CATEGORY_LABELS) as ProgramCategoryCode[];

/** 사찰별 체험 통계에서 한 사찰의 체험 수·종류를 꺼냅니다. */
export function getTempleProgramSummary(
  stats: ProgramStats,
  templeUuid: string,
): TempleProgramSummary {
  if (!stats) {
    return { count: null, categories: [] };
  }

  const temple = stats[templeUuid];
  return {
    count: temple?.count ?? 0,
    categories: CATEGORY_ORDER.filter((code) => temple?.categories.includes(code)).map(
      (code) => PROGRAM_CATEGORY_LABELS[code],
    ),
  };
}
