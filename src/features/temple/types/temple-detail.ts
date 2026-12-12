/* 사찰 상세 화면(/temples/[id])에서 쓰는 모양 */

/** 본문(HTML)을 나눈 조각: 문단 또는 사진 */
export type ContentBlock =
  { kind: "text"; text: string } | { kind: "image"; src: string; alt: string };

/** 본문 불러오기 결과 (후기를 고를 때 서버에서 불러옴) */
export type BoardContentResult =
  { ok: true; blocks: ContentBlock[] } | { ok: false; message: string };

/** 후기·공지 목록 한 줄 (목록 API 값만, 본문은 고를 때 따로 불러옴) */
export type TempleBoardItem = {
  id: string;
  title: string;
  /** 작성자 · 날짜 · 체험 이름 */
  meta: string;
  /** 대표 사진(https). 없으면 null */
  thumb: string | null;
  /** 따로 보는 상세 주소 (본문을 못 불러올 때 안내) */
  href: string;
};

/** 체험 타일 한 장 */
export type TempleProgramTile = {
  id: string;
  name: string;
  /** 분류 이름 (예: 템플스테이) */
  category: string;
  image: string;
  /** 1박 2일 · 당일 */
  stay: string;
  /** 성인 50,000원 */
  price: string;
};

/** 화면 아래 목차 항목. emphasis: 지금 읽는 곳이 아니어도 라임 바탕으로 눈에 띄게 (체험) */
export type TempleSectionNavItem = { id: string; label: string; emphasis?: boolean };
