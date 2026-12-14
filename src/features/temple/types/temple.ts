/** 일반 사용자에게 보이는 사찰 상태. 일시 중단(INACTIVE) 사찰도 목록에 보입니다. */
export type TempleStatus = "ACTIVE" | "INACTIVE";

/** GET /api/v1/temples 목록 한 줄 */
export type TempleSummaryResponse = {
  templeUuid: string;
  name: string;
  /** 지역 코드 (예: "11" 서울) */
  region: string;
  address: string;
  /** 위도·경도. 없으면 null (패스포트 지도에서 씀) */
  latitude?: number | null;
  longitude?: number | null;
  status: TempleStatus;
  /** 대표 사진 주소. 사진이 없으면 null */
  thumbnailUrl?: string | null;
};

/** 사찰 사진이 보이는 탭: 소개(INTRODUCTION) · 시설 안내(GUIDE) */
export type TempleImageUsage = "INTRODUCTION" | "GUIDE";

/** 사찰 상세의 사진 한 장 (탭 → sortOrder 순으로 옵니다) */
export type TempleImageResponse = {
  mediaUuid: string;
  usageType: TempleImageUsage;
  mediaUrl: string;
  sortOrder: number;
  /** 대표 사진이면 true (소개 · 시설 안내 사진 중 한 장) */
  representative: boolean;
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
  images?: TempleImageResponse[] | null;
};

/** GET /api/v1/regions 한 줄 (예: { code: "11", name: "서울" }) */
export type RegionResponse = {
  code: string;
  name: string;
};
