/** 글 상태. DB posts.status */
export type PostStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED";

/**
 * 내가 쓴 글 한 줄. 백엔드 GET /api/v1/posts/me 응답 칸 이름을 그대로 씁니다. (임시저장·숨김 포함, 삭제 제외)
 * 본문은 오지 않아서 미리보기 패널을 열 때 게시글 상세로 따로 불러옵니다. 시각은 UTC + Z로 옵니다.
 */
export type MyPost = {
  postUuid: string;
  /** 게시판 코드 (COMMUNITY, REVIEW 등) */
  boardCode: string;
  status: PostStatus;
  /** 관리자가 숨긴 글 */
  hidden: boolean;
  title: string;
  categoryName: string | null;
  /** 공개된 시각. 임시저장 글은 null */
  publishedAt: string | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
};

/** 마이페이지 게시글 화면에 넘기는 목록. 불러오지 못하면 loadFailed가 true이고 목록은 비어 있습니다. */
export type MyPostListState = {
  posts: MyPost[];
  loadFailed: boolean;
};

/** 미리보기 패널 본문 불러오기 결과. content는 서버에서 정리(sanitize)한 HTML입니다. */
export type MyPostContentResult = { ok: true; content: string } | { ok: false; message: string };
