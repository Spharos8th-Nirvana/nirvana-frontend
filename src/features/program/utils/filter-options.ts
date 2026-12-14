import type { ProgramCategoryCode } from "@/features/program/types/program";

export const categoryOptions: Array<{ value: ProgramCategoryCode; label: string }> = [
  { value: "TEMPLE_STAY", label: "템플스테이" },
  { value: "TEMPLE_FOOD", label: "사찰음식" },
  { value: "MINDFULNESS", label: "마음챙김" },
  { value: "SEON_MUDO", label: "선무도" },
  { value: "OTHER", label: "그 밖의 수행" },
];

export const regionGroupOptions = ["서울·경기", "강원", "충청", "전라", "경상", "제주"] as const;

/** 지역 묶음 → 화면 글자 키 (messages의 Programs.regionGroups). 주소 값은 한국어 그대로 둡니다. */
export const regionGroupMessageKeys = {
  "서울·경기": "capital",
  강원: "gangwon",
  충청: "chung",
  전라: "jeolla",
  경상: "gyeongsang",
  제주: "jeju",
} as const satisfies Record<(typeof regionGroupOptions)[number], string>;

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

/** 일정 조건. 글자는 messages의 Programs.filters.schedule.<key> (label, hint) */
export const scheduleOptions = [
  { value: "", key: "all" },
  { value: "0", key: "dayTrip" },
  { value: "1", key: "overnight" },
] as const;

/** 가격 바 단위·끝값 (원). 끝값에 두면 "이상"(위 제한 없음) */
export const PRICE_STEP = 5000;
export const PRICE_MAX = 150000;

/** 금액을 "1만 5천 원"처럼 읽기 쉽게 바꿉니다. 끝값이면 "15만 원 이상". 영어는 "₩15,000", "₩150,000+" */
export function formatPrice(value: number, language: string = "ko"): string {
  if (language === "en") {
    return `₩${Math.max(0, value).toLocaleString("en-US")}${value >= PRICE_MAX ? "+" : ""}`;
  }
  if (value <= 0) return "0원";
  const man = Math.floor(value / 10000);
  const cheon = Math.floor((value % 10000) / 1000);
  const text = [man ? `${man}만` : "", cheon ? `${cheon}천` : ""].filter(Boolean).join(" ");
  return `${text} 원${value >= PRICE_MAX ? " 이상" : ""}`;
}

/** 가격 조건이 걸려 있으면 "1만 원 ~ 5만 원" 같은 글자, 아니면 null */
export function formatPriceRange(
  minPrice: number,
  maxPrice: number,
  language: string = "ko",
): string | null {
  if (minPrice <= 0 && maxPrice >= PRICE_MAX) return null;
  return `${formatPrice(minPrice, language)} ~ ${formatPrice(maxPrice, language)}`;
}

/** 가격 바 값을 백엔드 조건(minPrice·maxPrice)으로 바꿉니다. 끝에 있으면 조건 없음 */
export function toPriceRange(filters: Pick<ProgramListFilters, "minPrice" | "maxPrice">): {
  minPrice?: number;
  maxPrice?: number;
} {
  return {
    minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
    maxPrice: filters.maxPrice < PRICE_MAX ? filters.maxPrice : undefined,
  };
}

function toPriceStep(value: string | undefined, fallback: number): number {
  const number = Number(value);
  if (!value || !Number.isFinite(number)) return fallback;
  return Math.min(Math.max(Math.round(number / PRICE_STEP) * PRICE_STEP, 0), PRICE_MAX);
}

export type ProgramRegionGroup = (typeof regionGroupOptions)[number];

/** 프로그램 목록 검색 조건 (주소의 쿼리에서 읽습니다) */
export type ProgramListFilters = {
  keyword: string;
  /** 입실일 YYYY-MM-DD. 없으면 "" */
  date: string;
  /** 0이면 인원 조건 없음 */
  people: number;
  /** "" 전체, "0" 당일, "1" 1박 이상 */
  nights: string;
  categories: ProgramCategoryCode[];
  regions: ProgramRegionGroup[];
  languageOnly: boolean;
  /** 성인 1인 최소 가격 (0이면 제한 없음) */
  minPrice: number;
  /** 성인 1인 최대 가격 (PRICE_MAX면 제한 없음) */
  maxPrice: number;
};

/** 인원 선택 최대값 ("4명 이상") */
export const MAX_PEOPLE = 4;

type SearchParam = string | string[] | undefined;

function paramValues(value: SearchParam): string[] {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

/** 주소의 쿼리를 검색 조건으로 바꿉니다. 모르는 값은 버립니다. */
export function parseProgramListFilters(params: Record<string, SearchParam>): ProgramListFilters {
  const date = paramValues(params.date)[0] ?? "";
  const people = Math.trunc(Number(paramValues(params.people)[0] ?? "0"));
  const nights = paramValues(params.nights)[0] ?? "";
  const minPrice = toPriceStep(paramValues(params.minPrice)[0], 0);
  const maxPrice = toPriceStep(paramValues(params.maxPrice)[0], PRICE_MAX);

  return {
    keyword: (paramValues(params.keyword)[0] ?? "").trim().slice(0, 50),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    people: Number.isFinite(people) ? Math.min(Math.max(people, 0), MAX_PEOPLE) : 0,
    nights: scheduleOptions.some((option) => option.value === nights) ? nights : "",
    categories: categoryOptions
      .map((option) => option.value)
      .filter((value) => paramValues(params.category).includes(value)),
    regions: regionGroupOptions.filter((group) => paramValues(params.region).includes(group)),
    languageOnly: paramValues(params.language)[0] === "1",
    minPrice: Math.min(minPrice, maxPrice),
    maxPrice: Math.max(minPrice, maxPrice),
  };
}
