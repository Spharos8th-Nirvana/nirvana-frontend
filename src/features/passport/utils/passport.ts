import {
  getKoreaRegionGroup,
  MAP_HEIGHT,
  MAINLAND,
  MAP_WIDTH,
  regionMapAreas,
} from "@/shared/data/korea-map";
import type {
  MyPassport,
  PassportNoteItem,
  PassportPeek,
  PassportRegionGroup,
  PassportTemple,
} from "@/features/passport/types/passport";

/** 지역 순서와 이름. 노트의 지역 쪽 머리말(영문·한자·한 줄 소개)도 함께 둡니다. */
export const passportRegions: {
  id: PassportRegionGroup;
  label: string;
  englishName: string;
  hanja: string;
  description: string;
}[] = [
  {
    id: "capital",
    label: "수도권",
    englishName: "SUDOGWON",
    hanja: "首都圈",
    description: "도심 가까이에서 만나는 고요",
  },
  {
    id: "gangwon",
    label: "강원",
    englishName: "GANGWON",
    hanja: "江原",
    description: "오대산 전나무 숲길의 절",
  },
  {
    id: "chung",
    label: "충청",
    englishName: "CHUNGCHEONG",
    hanja: "忠淸",
    description: "속리산과 덕숭산의 오래된 절",
  },
  {
    id: "jeolla",
    label: "전라",
    englishName: "JEOLLA",
    hanja: "全羅",
    description: "지리산과 조계산의 큰 절",
  },
  {
    id: "gbuk",
    label: "경북",
    englishName: "GYEONGBUK",
    hanja: "慶北",
    description: "천 년 고도와 소백산의 절",
  },
  {
    id: "gnam",
    label: "경남",
    englishName: "GYEONGNAM",
    hanja: "慶南",
    description: "가야산과 영축산의 큰 절",
  },
  {
    id: "jeju",
    label: "제주",
    englishName: "JEJU",
    hanja: "濟州",
    description: "한라산 기슭의 절",
  },
];

export function getRegionGroup(regionCode: string): PassportRegionGroup | null {
  return getKoreaRegionGroup(regionCode);
}

export function getRegionLabel(region: PassportRegionGroup): string {
  return passportRegions.find((item) => item.id === region)?.label ?? "";
}

/** 받은 스탬프의 사찰 목록 (사찰 정보에 있는 곳만) */
export function getVisitedTemples(passport: MyPassport): PassportTemple[] {
  const stampedTempleUuids = new Set(passport.stamps.map((stamp) => stamp.templeUuid));
  return passport.temples.filter((temple) => stampedTempleUuids.has(temple.templeUuid));
}

/** 지역별 모은 스탬프 수 */
export function countStampsByRegion(passport: MyPassport): Record<PassportRegionGroup, number> {
  const counts: Record<PassportRegionGroup, number> = {
    capital: 0,
    gangwon: 0,
    chung: 0,
    jeolla: 0,
    gbuk: 0,
    gnam: 0,
    jeju: 0,
  };

  for (const temple of getVisitedTemples(passport)) {
    const region = getRegionGroup(temple.regionCode);
    if (region) counts[region] += 1;
  }

  return counts;
}

/**
 * 지역 색 4단계 (옅음 → 짙음). 가장 많이 모은 지역이 가장 짙고, 나머지는 그 지역과 비교해 정합니다.
 * 디자인 초안(2026-11-30) 값이며, 색값은 globals.css의 passport-region-1~4에 있습니다.
 */
export const regionShadeColors = [
  "var(--color-passport-region-1)",
  "var(--color-passport-region-2)",
  "var(--color-passport-region-3)",
  "var(--color-passport-region-4)",
] as const;

/** 모은 수에 맞는 색. 한 곳도 안 갔으면 null */
export function getRegionShade(count: number, maxCount: number): string | null {
  if (count <= 0 || maxCount <= 0) return null;
  const level = Math.ceil((count / maxCount) * regionShadeColors.length);
  return regionShadeColors[Math.min(level, regionShadeColors.length) - 1];
}

/** 짙은 색(2단계 이상)인지. 그 위에 올리는 점은 밝은 색으로 바꿉니다. */
export function isDarkShade(shade: string | null): boolean {
  if (!shade) return false;
  return regionShadeColors.indexOf(shade as (typeof regionShadeColors)[number]) >= 1;
}

/** 본토 좌표 → 화면 좌표 (본토를 키우고 옮긴 위치) */
export function toScreenPoint(x: number, y: number): { x: number; y: number } {
  return { x: MAINLAND.x + MAINLAND.scale * x, y: MAINLAND.y + MAINLAND.scale * y };
}

/**
 * 위도·경도 → 화면 좌표.
 * 경계 지도에 맞춰 백령도·울릉도·제주도 위치로 맞춘 간단한 계산입니다. 사찰 점을 찍는 정도로만 씁니다.
 */
export function toMapPoint(latitude: number, longitude: number): { x: number; y: number } {
  return toScreenPoint(11 + 64.83 * (longitude - 124.69), 60 + 79.7 * (37.96 - latitude));
}

/**
 * 확대한 지도에 찍을 사찰 점 (화면 좌표). 가까운 사찰끼리 이름이 겹치지 않게
 * 동쪽 사찰부터 이름을 오른쪽에 두고, 바로 옆에 다른 사찰이 있으면 왼쪽에 둡니다.
 */
export function getTempleMarkers(
  temples: PassportTemple[],
  scale: number,
): { templeUuid: string; name: string; x: number; y: number; labelSide: "left" | "right" }[] {
  const markers: ReturnType<typeof getTempleMarkers> = [];
  const sortedTemples = temples
    .filter((temple) => temple.latitude !== null && temple.longitude !== null)
    .toSorted((a, b) => (b.longitude ?? 0) - (a.longitude ?? 0));

  for (const temple of sortedTemples) {
    const point = toMapPoint(temple.latitude ?? 0, temple.longitude ?? 0);
    const isCrowded = markers.some(
      (marker) =>
        marker.labelSide === "right" &&
        Math.hypot(marker.x - point.x, marker.y - point.y) * scale < 36,
    );
    markers.push({
      templeUuid: temple.templeUuid,
      name: temple.name,
      ...point,
      labelSide: isCrowded ? "left" : "right",
    });
  }

  return markers;
}

/** 지역을 고르면 확대할 크기와 위치 (화면 좌표). 전체 지도는 확대하지 않습니다. */
export function getMapZoom(region: PassportRegionGroup | null): {
  scale: number;
  x: number;
  y: number;
} {
  if (!region) return { scale: 1, x: 0, y: 0 };

  const [boxX, boxY, boxWidth, boxHeight] = regionMapAreas[region].box;
  const center = toScreenPoint(boxX, boxY);
  const width = boxWidth * MAINLAND.scale;
  const height = boxHeight * MAINLAND.scale;
  const scale = Math.min(3.4, Math.min(MAP_WIDTH / width, MAP_HEIGHT / height) * 0.82);

  return {
    scale,
    x: MAP_WIDTH / 2 - scale * center.x,
    y: MAP_HEIGHT / 2 - scale * center.y,
  };
}

/** 화면 좌표 → 지도 상자 안의 % 위치 (글자·동그라미를 올릴 때). zoom은 getMapZoom 결과 */
export function toMapPercent(
  x: number,
  y: number,
  zoom: { scale: number; x: number; y: number },
): { left: string; top: string } {
  const left = zoom.x + zoom.scale * x;
  const top = zoom.y + zoom.scale * y;
  return { left: `${(left / MAP_WIDTH) * 100}%`, top: `${(top / MAP_HEIGHT) * 100}%` };
}

/** 받은 날짜를 한국 시간 기준 "2026.10.20" 모양으로 (받은 시각은 UTC + Z로 옵니다) */
export function formatStampDate(issuedAt: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(issuedAt));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}.${part("month")}.${part("day")}`;
}

/** 노트 쪽 순서: 첫 장(전체) + 7개 지역 */
export const passportPages: (PassportRegionGroup | null)[] = [
  null,
  ...passportRegions.map((item) => item.id),
];

/** 노트 한 쪽에 보일 칸들. region이 null이면 전체. 받은 곳을 먼저, 받은 순서대로 */
export function getNoteItems(
  passport: MyPassport,
  region: PassportRegionGroup | null,
): PassportNoteItem[] {
  const stampByTemple = new Map(passport.stamps.map((stamp) => [stamp.templeUuid, stamp]));
  const temples = passport.temples.filter(
    (temple) => region === null || getRegionGroup(temple.regionCode) === region,
  );

  const rows = temples.map((temple) => {
    const stamp = stampByTemple.get(temple.templeUuid);
    const item: PassportNoteItem = {
      templeUuid: temple.templeUuid,
      templeName: temple.name,
      imageUrl: stamp?.thumbnailUrl ?? temple.stampImageUrl,
      collectedDate: stamp ? formatStampDate(stamp.issuedAt) : null,
      clue: temple.clue,
    };
    return { item, issuedAt: stamp?.issuedAt ?? null };
  });

  return rows
    .toSorted((a, b) => {
      if (a.issuedAt && b.issuedAt) return a.issuedAt.localeCompare(b.issuedAt);
      if (a.issuedAt) return -1;
      if (b.issuedAt) return 1;
      return 0;
    })
    .map((row) => row.item);
}

/** 홈 패스포트 간단 보기에 보여 줄 최근 스탬프 수 */
const PEEK_STAMP_COUNT = 3;

/** 홈 패스포트 간단 보기: 받은 스탬프 수, 전체 사찰 수, 다녀온 지역 수, 최근에 받은 스탬프 3장 (최근 것부터) */
export function getPassportPeek(passport: MyPassport): PassportPeek {
  const recentStamps = passport.stamps
    .toSorted((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .slice(0, PEEK_STAMP_COUNT)
    .map((stamp): PassportNoteItem => ({
      templeUuid: stamp.templeUuid,
      templeName: stamp.templeName,
      imageUrl: stamp.thumbnailUrl,
      collectedDate: formatStampDate(stamp.issuedAt),
      clue: null,
    }));

  return {
    stampCount: passport.stamps.length,
    templeCount: passport.temples.length,
    visitedRegionCount: Object.values(countStampsByRegion(passport)).filter((count) => count > 0)
      .length,
    regionCount: passportRegions.length,
    recentStamps,
  };
}
