/** 게시판 코드. DB boardTypes.code */
export type BoardCode = "COMMUNITY" | "NOTICE" | "FAQ" | "REVIEW";

/** 글 상태. DB posts.status */
export type PostStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED";

/**
 * 내가 쓴 글 한 줄. 백엔드 GET /api/v1/posts/me 응답 모양을 따릅니다. (임시저장·숨김 포함, 삭제 제외)
 * 경로와 응답 필드 이름은 API 연결 때 다시 확인합니다.
 */
export type MyPost = {
  postUuid: string;
  /** 임시: 지금 커뮤니티 상세 주소가 숫자(/community/1)라서 둡니다. API 연결 후 postUuid로 바뀝니다. */
  postId: number;
  boardCode: BoardCode;
  categoryName: string | null;
  title: string;
  status: PostStatus;
  /** 운영자가 숨긴 글 */
  hidden: boolean;
  createdAt: string;
  /** 공개된 시각. 임시저장 글은 null */
  publishedAt: string | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  /**
   * 본문 HTML (패널 미리보기용).
   * 임시: 목록 응답에는 본문이 없을 수 있어요. API 연결 후에는 패널을 열 때 글 상세 API로 받습니다.
   */
  content: string;
};
