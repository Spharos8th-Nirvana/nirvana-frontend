/** 일반 사용자에게 보이는 사찰 상태. 일시 중단(INACTIVE) 사찰도 목록에 보입니다. */
export type TempleStatus = "ACTIVE" | "INACTIVE";

/** GET /api/v1/temples 목록 한 줄 */
export type TempleSummaryResponse = {
  templeUuid: string;
  name: string;
  /** 지역 코드 (예: "11" 서울) */
  region: string;
  address: string;
  status: TempleStatus;
};

/** GET /api/v1/temples/{templeUuid} */
export type TempleDetailResponse = TempleSummaryResponse & {
  postalCode: string | null;
  addressDetail: string | null;
  latitude: number | null;
  longitude: number | null;
  contactNumber: string | null;
  introduction: string | null;
  /** 시설 안내 (자유 글) */
  facilities: string | null;
};

/** GET /api/v1/regions 한 줄 (예: { code: "11", name: "서울" }) */
export type RegionResponse = {
  code: string;
  name: string;
};
