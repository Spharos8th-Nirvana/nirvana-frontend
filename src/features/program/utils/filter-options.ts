import type { ProgramCategoryCode } from "@/features/program/types/program";

export const categoryOptions: Array<{ value: ProgramCategoryCode; label: string }> = [
  { value: "TEMPLE_STAY", label: "템플스테이" },
  { value: "TEMPLE_FOOD", label: "사찰음식" },
  { value: "MINDFULNESS", label: "마음챙김" },
  { value: "SEON_MUDO", label: "선무도" },
  { value: "OTHER", label: "그 밖의 수행" },
];

export const regionGroupOptions = ["서울·경기", "강원", "충청", "전라", "경상", "제주"] as const;

export const regionNamesByGroup: Record<(typeof regionGroupOptions)[number], string[]> = {
  "서울·경기": ["서울", "서울특별시", "경기", "경기도", "인천", "인천광역시"],
  강원: ["강원", "강원도", "강원특별자치도"],
  충청: ["충북", "충청북도", "충남", "충청남도", "대전", "대전광역시", "세종", "세종특별자치시"],
  전라: ["전북", "전라북도", "전북특별자치도", "전남", "전라남도", "광주", "광주광역시"],
  경상: [
    "경북",
    "경상북도",
    "경남",
    "경상남도",
    "부산",
    "부산광역시",
    "대구",
    "대구광역시",
    "울산",
    "울산광역시",
  ],
  제주: ["제주", "제주특별자치도"],
};

export const scheduleOptions = [
  { value: "", label: "전체" },
  { value: "0", label: "당일", hint: "하루 안에 마치는 체험" },
  { value: "1", label: "1박 2일", hint: "산사에서 하루 머무는 체험" },
] as const;

export const sortOptions = [
  { value: "recommended", label: "추천순" },
  { value: "price-asc", label: "낮은 가격순" },
  { value: "price-desc", label: "높은 가격순" },
] as const;

export type ProgramSort = (typeof sortOptions)[number]["value"];

export function toProgramSort(value: string | undefined): ProgramSort {
  return sortOptions.some((option) => option.value === value)
    ? (value as ProgramSort)
    : "recommended";
}
