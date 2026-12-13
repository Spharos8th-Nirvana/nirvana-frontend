/**
 * 커뮤니티 API 응답 타입. 백엔드 커뮤니티 API 문서(2026-11-30, develop 865ec9a) 기준입니다.
 * 시각 값은 모두 UTC + Z(예: "2026-11-30T05:40:00Z")라서 화면에서는 shared/utils/format-date로 바꿔 보여 줍니다.
 */

/** 백엔드 공통 응답 모양. 성공하면 data에 값이 옵니다. */
export type ApiResponse<T> = {
  success: boolean;
  data: T;
  error: {
    code: string;
    message: string;
  } | null;
};

/** 목록(페이지) 응답. page는 0부터 셉니다. */
export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/** 게시판 종류. GET /api/v1/boards (화면에 쓰는 칸만) */
export type CommunityBoard = {
  code: string;
  name: string;
  allowComment: boolean;
  allowLike: boolean;
  /** 본문에 사진을 넣을 수 있는 게시판인지 */
  allowImage: boolean;
  useCategory: boolean;
  canRead: boolean;
  canWrite: boolean;
};

/** 카테고리. GET /api/v1/boards/{boardCode}/categories */
export type CommunityCategory = {
  categoryUuid: string;
  name: string;
  sortOrder: number;
};

/** 목록 정렬. LATEST: 최신순(기본), LIKES: 좋아요 많은 순 */
export type CommunityPostSort = "LATEST" | "LIKES";

/** 게시글 목록 한 줄. GET /api/v1/boards/{boardCode}/posts (본문 없음) */
export type CommunityPostSummary = {
  postUuid: string;
  title: string;
  /** 작성자 닉네임 */
  authorName: string;
  categoryUuid: string | null;
  categoryName: string | null;
  thumbnailMediaUuid: string | null;
  /** 대표 이미지 주소. 없으면 null */
  thumbnailUrl: string | null;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
};

export type CommunityAuthorType = "USER" | "OPERATOR" | "ADMIN";

/** 볼 수 있는 게시글 상세. GET /api/v1/posts/{postUuid} */
export type CommunityPostDetail = {
  postUuid: string;
  viewable: true;
  title: string;
  /** 본문 HTML. 화면에 넣기 전에 sanitizeContentHtml로 정리합니다. */
  content: string;
  authorName: string;
  authorType: CommunityAuthorType;
  boardCode: string;
  categoryUuid: string | null;
  categoryName: string | null;
  thumbnailMediaUuid: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  /** 내가 쓴 글인지 (수정·삭제 버튼에 씀). 화면 표시용이고, 권한은 서버가 다시 확인합니다. */
  mine: boolean;
  /** 내가 좋아요를 눌렀는지. 백엔드가 아직 항상 false로 줍니다(12/09 확인, 채우면 그대로 맞게 보임). */
  likedByMe: boolean;
  /** 아직 백엔드에서 채우지 않아 항상 false */
  pinned: boolean;
};

/** 볼 수 없는 글(숨김 글을 남이 볼 때, 삭제된 글)은 postUuid 말고 모두 null입니다. */
export type CommunityPostUnviewable = {
  postUuid: string;
  viewable: false;
};

export type CommunityPostDetailResponse = CommunityPostDetail | CommunityPostUnviewable;

/**
 * 댓글. GET /api/v1/posts/{postUuid}/comments
 * 깊이(depth)는 0(댓글) → 1(답글) → 2(답글의 답글)이고, 답글은 replies에 담겨 옵니다.
 * 삭제·숨김 댓글은 남은 답글이 있을 때만 자리가 오고, 그때 content는 null입니다.
 */
export type CommunityComment = {
  commentUuid: string;
  content: string | null;
  authorName: string;
  authorType: CommunityAuthorType;
  createdAt: string;
  updatedAt: string;
  depth: number;
  deleted: boolean;
  hidden: boolean;
  /** 내가 쓴 댓글인지 (수정·삭제 버튼에 씀) */
  mine: boolean;
  /** 댓글 좋아요 수 */
  likeCount: number;
  /** 내가 좋아요를 눌렀는지 (로그인하지 않았으면 false) */
  likedByMe: boolean;
  replies: CommunityComment[];
};

/** 댓글 좋아요 켜기(PUT)·끄기(DELETE) 응답. PUT·DELETE /api/v1/comments/{commentUuid}/like */
export type CommentLikeResponse = {
  likeCount: number;
  liked: boolean;
};

/** 댓글 좋아요 결과 (Server Action → 화면) */
export type ToggleCommentLikeResult =
  | { ok: true; likeCount: number; liked: boolean }
  | { ok: false; message: string; needsLogin?: boolean };

/** 댓글 수정·삭제 결과 (Server Action → 화면) */
export type ChangeCommentResult =
  { ok: true } | { ok: false; message: string; needsLogin?: boolean };

/** 글 상태. DRAFT: 임시저장, PUBLISHED: 바로 공개 (예약 공개 SCHEDULED는 아직 API가 받지 않음) */
export type CommunityPostStatus = "DRAFT" | "PUBLISHED";

/** 글쓰기 요청. POST /api/v1/boards/{boardCode}/posts */
export type CreateCommunityPostRequest = {
  /** 200자 이내 */
  title: string;
  /** 에디터가 만든 HTML. 백엔드가 허용한 태그만 남기고, img는 지웁니다. */
  content: string;
  /** 카테고리를 쓰는 게시판은 꼭 보내고, 안 쓰는 게시판은 보내지 않습니다. */
  categoryUuid?: string;
  status: CommunityPostStatus;
};

/** 글쓰기 응답 (201) */
export type CreateCommunityPostResponse = {
  postUuid: string;
  title: string;
  authorName: string;
  status: CommunityPostStatus;
  /** 임시저장 글은 null */
  publishedAt: string | null;
};

/** 글쓰기 결과 (Server Action이 화면에 돌려주는 값). 실패 문구에는 서버 내부 정보를 넣지 않습니다. */
export type CreateCommunityPostResult =
  { ok: true; postUuid: string; status: CommunityPostStatus } | { ok: false; message: string };

/**
 * 글 수정 요청. PATCH /api/v1/posts/{postUuid}
 * 제목·본문·카테고리·대표 이미지를 보낸 값으로 모두 바꿉니다. 대표 이미지를 빼고 보내면 비워집니다.
 * 상태(임시저장·공개)는 바꾸지 않습니다.
 */
export type UpdateCommunityPostRequest = {
  title: string;
  content: string;
  categoryUuid?: string;
  /** 본문 사진 중 하나 */
  thumbnailMediaUuid?: string;
};

/** 글 수정 응답 (200) */
export type UpdateCommunityPostResponse = {
  postUuid: string;
  title: string;
  status: CommunityPostStatus;
};

/** 글 수정 결과 (Server Action → 화면) */
export type UpdateCommunityPostResult =
  { ok: true; postUuid: string; status: CommunityPostStatus } | { ok: false; message: string };

/** 글 삭제 결과 (Server Action → 화면) */
export type DeleteCommunityPostResult = { ok: true } | { ok: false; message: string };

/** 좋아요·취소 응답. PUT·DELETE /api/v1/posts/{postUuid}/like (반영된 뒤의 수와 내 상태) */
export type PostLikeResponse = {
  likeCount: number;
  liked: boolean;
};

/** 좋아요 결과 (Server Action → 화면). needsLogin이면 로그인 안내를 보여 줍니다. */
export type TogglePostLikeResult =
  | { ok: true; likeCount: number; liked: boolean }
  | { ok: false; message: string; needsLogin?: boolean };

/** 댓글·답글 작성 요청. POST /api/v1/posts/{postUuid}/comments (일반 텍스트, 2000자 이내) */
export type CreateCommentRequest = {
  content: string;
  /** 답글일 때만 보냅니다. */
  parentCommentUuid?: string;
};

/** 댓글 작성 응답 (201) */
export type CreateCommentResponse = {
  commentUuid: string;
  content: string;
  authorName: string;
  depth: number;
};

/** 댓글 작성 결과 (Server Action → 화면). needsLogin이면 로그인 안내를 보여 줍니다. */
export type CreateCommentResult =
  { ok: true } | { ok: false; message: string; needsLogin?: boolean };
