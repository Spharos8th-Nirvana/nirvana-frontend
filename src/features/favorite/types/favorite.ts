/** 즐겨찾기 대상. DB favorites.targetType */
export type FavoriteTargetType = "TEMPLE" | "PROGRAM";

/**
 * 즐겨찾기 카드 한 장.
 * DB favorites에는 대상 종류·uuid만 있고, 카드 내용(이름·사진)은 BFF가 사찰·프로그램 정보(catalog_query)에서 조합해 줍니다.
 * 응답 모양은 API 연결 때 다시 확인합니다.
 */
export type FavoriteCard = {
  targetType: FavoriteTargetType;
  /** 임시: 지금 상세 주소가 숫자(/temples/1)라서 숫자를 문자열로 넣습니다. API 연결 후 uuid로 바뀝니다. */
  targetUuid: string;
  name: string;
  /** 이름 위에 작게 보이는 한 줄. 사찰: 지역 이름(catalog_query.temples.regionName) / 프로그램: 사찰 이름 */
  caption: string;
  /** 대표 사진. 없으면 null */
  imageUrl: string | null;
  /** 즐겨찾기한 시각 */
  createdAt: string;
};

/** 즐겨찾기 해제 결과 */
export type RemoveFavoriteResult = { ok: true } | { ok: false };
