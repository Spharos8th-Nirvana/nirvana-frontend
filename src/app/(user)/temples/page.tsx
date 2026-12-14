import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getProgramStatsByTemple } from "@/features/program/api/program-api";
import { PROGRAM_CATEGORY_LABELS } from "@/features/program/utils/program-mapper";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import TemplesTemplate from "@/features/temple/components/templates/TemplesTemplate";
import type { ProgramCategoryCode } from "@/features/program/types/program";
import type { ExplorerTemple } from "@/features/temple/types/temple-explorer";
import { parseRegionParam } from "@/features/temple/utils/temple-explorer";
import { isImageUrl } from "@/features/temple/utils/temple-images";
import { getProvinceNameTranslator } from "@/i18n/province-names";
import { ApiError } from "@/lib/api/server-api-client";
import { getKoreaRegionGroup } from "@/shared/data/korea-map";

// 빌드할 때 백엔드를 부르지 않고, 요청이 올 때마다 새로 불러옵니다.
export const dynamic = "force-dynamic";

type TemplesPageProps = {
  searchParams: Promise<{
    /** 지역 묶음(gnam) 또는 예전 주소의 시·도 코드(48) */
    region?: string | string[];
    keyword?: string | string[];
  }>;
};

export default async function TemplesPage({ searchParams }: TemplesPageProps) {
  const params = await searchParams;
  const keyword = (Array.isArray(params.keyword) ? params.keyword[0] : params.keyword) ?? "";

  // 사찰 전체를 한 번 받아 화면에서 지역 묶음·검색어로 거릅니다.
  // 체험 수·종류는 못 불러와도 사찰 목록은 보여 줍니다. (체험 수·종류 줄만 숨김)
  const [temples, regions, programStats, provinceName] = await Promise.all([
    getTemples(),
    getRegions(),
    getProgramStatsByTemple().catch((error: unknown) => {
      // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
      console.error(
        "[temple] 사찰별 체험 수·종류를 불러오지 못했습니다.",
        error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
      );
      return null;
    }),
    getProvinceNameTranslator(),
  ]);
  // 로그인했으면 사찰의 하트 상태를 불러옵니다. (못 불러오면 모두 빈 하트)
  const favoriteUuids = new Set(
    await getFavoritedUuids(
      "TEMPLE",
      temples.map((temple) => temple.templeUuid),
    ),
  );
  const regionNames = new Map(
    regions.map((region) => [region.code, provinceName(region.code, region.name)]),
  );
  // 체험 종류는 사찰마다 같은 순서로 보여 줍니다. (템플스테이 → 사찰음식 → 마음챙김 → 선무도 → 그 밖의 수행)
  const categoryOrder = Object.keys(PROGRAM_CATEGORY_LABELS) as ProgramCategoryCode[];

  const explorerTemples: ExplorerTemple[] = temples.map((temple) => ({
    templeUuid: temple.templeUuid,
    name: temple.name,
    regionGroup: getKoreaRegionGroup(temple.region),
    regionName: regionNames.get(temple.region) ?? "",
    address: temple.address,
    status: temple.status,
    programCount: programStats ? (programStats[temple.templeUuid]?.count ?? 0) : null,
    programCategories: categoryOrder.filter((code) =>
      programStats?.[temple.templeUuid]?.categories.includes(code),
    ),
    thumbnailUrl: isImageUrl(temple.thumbnailUrl) ? temple.thumbnailUrl : null,
    favorited: favoriteUuids.has(temple.templeUuid),
  }));

  return (
    <TemplesTemplate
      temples={explorerTemples}
      initialRegion={parseRegionParam(params.region)}
      initialKeyword={keyword}
    />
  );
}
