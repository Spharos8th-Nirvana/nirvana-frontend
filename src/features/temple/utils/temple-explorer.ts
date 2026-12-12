import { getKoreaRegionGroup, koreaRegions, type KoreaRegionGroup } from "@/shared/data/korea-map";
import type { ExplorerTemple } from "@/features/temple/types/temple-explorer";

/**
 * 주소의 region 값 → 지역 묶음.
 * 묶음 이름(?region=gnam)과 예전 주소의 시·도 코드(?region=48) 둘 다 받습니다. 모르는 값이면 null(전국)
 */
export function parseRegionParam(value: string | string[] | undefined): KoreaRegionGroup | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const group = koreaRegions.find((region) => region.id === raw);
  return group ? group.id : getKoreaRegionGroup(raw);
}

/** 지역 묶음 이름 (예: gnam → 경남). 없으면 undefined */
export function getRegionLabel(region: KoreaRegionGroup | null): string | undefined {
  return koreaRegions.find((item) => item.id === region)?.label;
}

/** 지역 묶음마다 사찰 수 */
export function countTemplesByRegion(temples: ExplorerTemple[]): Record<KoreaRegionGroup, number> {
  const counts = Object.fromEntries(koreaRegions.map((region) => [region.id, 0])) as Record<
    KoreaRegionGroup,
    number
  >;
  for (const temple of temples) {
    if (temple.regionGroup) counts[temple.regionGroup] += 1;
  }
  return counts;
}

/** 고른 지역 + 검색어(사찰 이름 · 시·도 이름 · 지역 묶음 이름 · 주소)로 거르기 */
export function filterTemples(
  temples: ExplorerTemple[],
  region: KoreaRegionGroup | null,
  keyword: string,
): ExplorerTemple[] {
  const query = keyword.trim().toLocaleLowerCase("ko-KR");
  return temples.filter((temple) => {
    if (region && temple.regionGroup !== region) return false;
    if (!query) return true;
    return [
      temple.name,
      temple.regionName,
      getRegionLabel(temple.regionGroup) ?? "",
      temple.address,
    ].some((text) => text.toLocaleLowerCase("ko-KR").includes(query));
  });
}
