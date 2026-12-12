/** 즐겨찾기 대상 (member 서비스 FavoriteTargetType) */
export type FavoriteTargetType = "TEMPLE" | "PROGRAM";

/* ---------- 백엔드 응답 (member) ---------- */

/** 즐겨찾기 한 건. 대상 종류·uuid만 오고 이름·사진은 오지 않습니다. */
export type FavoriteResponse = {
  targetType: FavoriteTargetType;
  targetUuid: string;
  /** 즐겨찾기한 시각 (UTC, 예: 2026-12-12T01:00:00Z) */
  createdAt: string;
};

/** GET /api/v1/favorites (최근에 즐겨찾기한 것부터) */
export type FavoritePageResponse = {
  items: FavoriteResponse[];
  page: number;
  size: number;
  totalElements: number;
};

/** GET /api/v1/favorites/status */
export type FavoriteStatusResponse = {
  items: { targetUuid: string; favorited: boolean }[];
};

/* ---------- 화면에서 쓰는 모양 ---------- */

/** 하트 버튼이 받는 대상 정보 (이름은 버튼 읽기 문구에 씁니다) */
export type FavoriteTarget = {
  targetType: FavoriteTargetType;
  targetUuid: string;
  name: string;
};

/**
 * 즐겨찾기 카드 한 장.
 * 즐겨찾기 API에는 대상 종류·uuid만 있어서, 이름·사진은 페이지가 사찰·프로그램 목록에서 찾아 넣습니다.
 */
export type FavoriteCard = FavoriteTarget & {
  /** 이름 위에 작게 보이는 한 줄. 사찰: 지역 이름 / 프로그램: 사찰 이름 */
  caption: string;
  /** 대표 사진(https). 없으면 null */
  imageUrl: string | null;
  /** 즐겨찾기한 시각 (UTC) */
  createdAt: string;
  /** 사찰·프로그램 목록에서 찾았는지. 판매가 끝났거나 지워진 대상이면 false (상세로 가지 않음) */
  available: boolean;
};

/** 즐겨찾기 켜기·끄기 결과 */
export type SetFavoriteResult =
  { ok: true; favorited: boolean } | { ok: false; message: string; needsLogin?: boolean };
