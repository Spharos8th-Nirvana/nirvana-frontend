import type { KoreaRegionGroup } from "@/shared/data/korea-map";
import type { TempleStatus } from "@/features/temple/types/temple";
import type { ProgramCategoryCode } from "@/features/program/types/program";

/** 사찰 찾기 카드 한 장 (페이지가 사찰 목록·지역 이름·체험 수·찜 상태를 합쳐 만듦) */
export type ExplorerTemple = {
  templeUuid: string;
  name: string;
  /** 지역 묶음. 모르는 지역 코드면 null (전국에서만 보임) */
  regionGroup: KoreaRegionGroup | null;
  /** 시·도 이름 (예: 경남, 영어면 South Gyeongsang). 못 찾으면 빈 문자열 */
  regionName: string;
  address: string;
  status: TempleStatus;
  /** 판매 중인 체험 수. 전체를 다 받지 못해 모르면 null (체험 줄을 숨김) */
  programCount: number | null;
  /** 진행 중인 체험 종류 코드 (예: TEMPLE_STAY). 화면에서 언어에 맞는 이름으로 바꿉니다. 모르면 빈 배열 */
  programCategories: ProgramCategoryCode[];
  /** https 대표 사진 주소. 없으면 null */
  thumbnailUrl: string | null;
  favorited: boolean;
};
