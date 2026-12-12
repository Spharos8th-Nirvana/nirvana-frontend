/* 사찰 게시판(공지 등) API 모양 (community-service) */

/** 사찰 게시판 탭. GET /api/v1/temple-board-tabs/{templeUuid} */
export type TempleBoardTab = {
  /** 게시판 종류 코드 (탭 글 목록 주소에 씀) */
  boardCode: string;
  /** 운영자가 정한 탭 이름 (예: 공지사항) */
  name: string;
};

/** 탭 글 목록 한 줄. GET /api/v1/temple-board-tabs/{templeUuid}/{boardCode}/posts (본문 없음) */
export type TempleBoardPost = {
  postUuid: string;
  title: string;
  authorName: string;
  categoryUuid: string | null;
  categoryName: string | null;
  thumbnailMediaUuid: string | null;
  thumbnailUrl: string | null;
  /** 공개 시각 */
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
};

/** 사찰 상세에 보여 줄 게시판 하나 (글이 있는 탭만) */
export type TempleBoardSection = TempleBoardTab & {
  posts: TempleBoardPost[];
};
