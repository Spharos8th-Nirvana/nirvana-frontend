/** 지도와 노트에서 쓰는 7개 지역 묶음. DB의 시·도 코드(regions.code)를 화면에서 이 묶음으로 모읍니다. */
import type { KoreaRegionGroup } from "@/shared/data/korea-map";

/** 패스포트 지역 묶음 (공통 지도 데이터의 7개 묶음과 같음) */
export type PassportRegionGroup = KoreaRegionGroup;

/** 받은 스탬프 한 장 API 응답. GET /api/v1/passports/me/stamps (program-temple). 이름·그림은 발급 당시 도안 그대로 */
export type StampResponse = {
  stampUuid: string;
  templeUuid: string;
  /** 발급 당시 도안 이름 */
  templateName: string;
  /** 도안 그림 파일 (media 서비스) */
  mediaUuid: string;
  /** 받은 순간. UTC + 오프셋(Z) 형식 */
  issuedAt: string;
};

/** 화면에서 쓰는 받은 스탬프 한 장 (API 응답 + 사찰 이름·그림 주소) */
export type StampCard = {
  stampUuid: string;
  templeUuid: string;
  templeName: string;
  /** 발급 당시 도안 이름 */
  templateName: string;
  /** 도안 그림 주소. 만들 수 없으면 null */
  thumbnailUrl: string | null;
  /** 받은 순간. UTC + 오프셋(Z) 형식 (팀 시간 기준) */
  issuedAt: string;
};

/** 패스포트를 만들 때 페이지가 넘겨 주는 사찰 정보 (공개 사찰 목록 GET /api/v1/temples 의 일부) */
export type PassportTempleSource = {
  templeUuid: string;
  name: string;
  /** 시·도 코드 (regions.code) */
  region: string;
  latitude?: number | null;
  longitude?: number | null;
};

/**
 * 패스포트에 보이는 사찰 한 곳 (받지 않은 사찰 포함).
 * 스탬프 응답에는 지역·위치가 없어서 공개 사찰 목록과 합칩니다.
 */
export type PassportTemple = {
  templeUuid: string;
  name: string;
  /** 시·도 코드 (regions.code) */
  regionCode: string;
  latitude: number | null;
  longitude: number | null;
  /** 받지 않은 곳에 보여 줄 사찰별 도안 그림. 사찰별 도안 API가 없어 지금은 null (공통 윤곽) [백엔드 확인] */
  stampImageUrl: string | null;
  /** 아직 받지 않은 곳에 보여 줄 단서 한 줄. DB에 칸이 없어 지금은 null [기획·백엔드 확인] */
  clue: string | null;
};

/** 내 패스포트: 받은 스탬프 + 전체 사찰 목록 */
export type MyPassport = {
  stamps: StampCard[];
  temples: PassportTemple[];
};

/** 노트 한 칸 (받은 스탬프 또는 아직 받지 않은 사찰) */
export type PassportNoteItem = {
  templeUuid: string;
  templeName: string;
  imageUrl: string | null;
  /** 받은 날짜 ("2026.10.20"). 받지 않았으면 null */
  collectedDate: string | null;
  clue: string | null;
};

/** 홈 패스포트 간단 보기: 받은 스탬프 수, 전체 사찰 수, 다녀온 지역 수, 최근 스탬프 */
export type PassportPeek = {
  stampCount: number;
  templeCount: number;
  /** 스탬프를 받은 지역 수 (7개 지역 중) */
  visitedRegionCount: number;
  /** 전체 지역 수 */
  regionCount: number;
  /** 최근에 받은 스탬프 (최근 것부터) */
  recentStamps: PassportNoteItem[];
};
