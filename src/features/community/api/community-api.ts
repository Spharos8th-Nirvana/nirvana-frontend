import "server-only";

import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
import type {
  ApiResponse,
  CommunityBoard,
  CommunityCategory,
  CommunityComment,
  CommentLikeResponse,
  CommunityPostDetailResponse,
  CommunityPostSort,
  CommunityPostSummary,
  CreateCommentRequest,
  CreateCommentResponse,
  CreateCommunityPostRequest,
  CreateCommunityPostResponse,
  PageResponse,
  PostLikeResponse,
  UpdateCommunityPostRequest,
  UpdateCommunityPostResponse,
} from "@/features/community/types/community";

/**
 * 커뮤니티 API (서버에서만 부름). 프론트는 로그인 헤더(X-User-Id 등)를 직접 보내지 않습니다.
 * 로그인 쿠키가 있으면 serverApiRequest가 Bearer 토큰을 붙입니다(없으면 비회원으로 부름).
 * 경로는 팀 API 규칙(07-api.md)의 공개 경로 /api/v1/{리소스}입니다.
 */

/** 커뮤니티 화면이 보여 주는 게시판 */
export const COMMUNITY_BOARD_CODE = "COMMUNITY";

/** 공지사항 게시판 */
export const NOTICE_BOARD_CODE = "NOTICE";

/** 한 쪽에 보일 글 수 (API 기본값과 같음) */
export const COMMUNITY_PAGE_SIZE = 20;

/** 한 번에 받을 원댓글 수 (API 최대값) */
const COMMENT_PAGE_SIZE = 100;

async function getData<T>(path: string): Promise<T> {
  const response = await serverApiRequest<ApiResponse<T>>(path);
  return response.data;
}

/** 운영 중인 게시판 목록 (canRead·canWrite는 요청한 사람 기준) */
export function getBoards(): Promise<CommunityBoard[]> {
  return getData("/api/v1/boards");
}

/** 게시판의 카테고리 목록 (sortOrder 순) */
export function getCategories(boardCode: string): Promise<CommunityCategory[]> {
  return getData(`/api/v1/boards/${encodeURIComponent(boardCode)}/categories`);
}

export type GetPostsParams = {
  categoryUuid?: string;
  /** 제목 검색어 (50자 이내) */
  keyword?: string;
  sortBy: CommunityPostSort;
  /** 0부터 */
  page: number;
  /** 한 쪽 글 수. 없으면 COMMUNITY_PAGE_SIZE (API 최대 100) */
  size?: number;
};
/** 게시판의 공개 글 목록 */
export function getPosts(
  boardCode: string,
  { categoryUuid, keyword, sortBy, page, size = COMMUNITY_PAGE_SIZE }: GetPostsParams,
): Promise<PageResponse<CommunityPostSummary>> {
  const query = new URLSearchParams({
    sortBy,
    page: String(page),
    size: String(size),
  });
  if (categoryUuid) query.set("categoryUuid", categoryUuid);
  if (keyword) query.set("keyword", keyword);

  return getData(`/api/v1/boards/${encodeURIComponent(boardCode)}/posts?${query}`);
}

/** 게시글 상세. 볼 수 없는 글은 viewable: false로 옵니다. */
export function getPost(postUuid: string): Promise<CommunityPostDetailResponse> {
  return getData(`/api/v1/posts/${encodeURIComponent(postUuid)}`);
}

/** 게시글의 댓글 목록 (답글은 replies 안에) */
export function getComments(postUuid: string): Promise<PageResponse<CommunityComment>> {
  const query = new URLSearchParams({ page: "0", size: String(COMMENT_PAGE_SIZE) });
  return getData(`/api/v1/posts/${encodeURIComponent(postUuid)}/comments?${query}`);
}

/** 글쓰기 (임시저장 또는 바로 공개) */
export async function createPost(
  boardCode: string,
  request: CreateCommunityPostRequest,
): Promise<CreateCommunityPostResponse> {
  const response = await serverApiRequest<ApiResponse<CreateCommunityPostResponse>>(
    `/api/v1/boards/${encodeURIComponent(boardCode)}/posts`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
  );
  return response.data;
}

/** 글 수정 (작성자 본인만, 백엔드가 최종 확인) */
export async function updatePost(
  postUuid: string,
  request: UpdateCommunityPostRequest,
): Promise<UpdateCommunityPostResponse> {
  const response = await serverApiRequest<ApiResponse<UpdateCommunityPostResponse>>(
    `/api/v1/posts/${encodeURIComponent(postUuid)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
  );
  return response.data;
}

/** 글 삭제 (작성자 본인·ADMIN, 삭제 표시만. 이미 지운 글도 204) */
export async function deletePost(postUuid: string): Promise<void> {
  await serverApiRequest<void>(`/api/v1/posts/${encodeURIComponent(postUuid)}`, {
    method: "DELETE",
  });
}

/** 댓글·답글 작성 (로그인한 사람만, 공개 글에만) */
export async function createComment(
  postUuid: string,
  request: CreateCommentRequest,
): Promise<CreateCommentResponse> {
  const response = await serverApiRequest<ApiResponse<CreateCommentResponse>>(
    `/api/v1/posts/${encodeURIComponent(postUuid)}/comments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
  );
  return response.data;
}

/**
 * 좋아요 켜기(PUT)·끄기(DELETE). USER만 부를 수 있고, 같은 요청을 여러 번 보내도 결과가 같습니다.
 * 응답은 반영된 뒤의 좋아요 수와 내 상태입니다.
 */
export async function setPostLike(postUuid: string, like: boolean): Promise<PostLikeResponse> {
  const response = await serverApiRequest<ApiResponse<PostLikeResponse>>(
    `/api/v1/posts/${encodeURIComponent(postUuid)}/like`,
    { method: like ? "PUT" : "DELETE" },
  );
  return response.data;
}

/** 댓글 좋아요 켜기(PUT)·끄기(DELETE). 같은 요청을 여러 번 보내도 결과가 같습니다. */
export async function setCommentLike(
  commentUuid: string,
  like: boolean,
): Promise<CommentLikeResponse> {
  const response = await serverApiRequest<ApiResponse<CommentLikeResponse>>(
    `/api/v1/comments/${encodeURIComponent(commentUuid)}/like`,
    { method: like ? "PUT" : "DELETE" },
  );
  return response.data;
}

/** 댓글 수정 (작성자 본인만, 백엔드가 최종 확인. 일반 텍스트 2000자 이내) */
export async function updateComment(commentUuid: string, content: string): Promise<void> {
  await serverApiRequest<unknown>(`/api/v1/comments/${encodeURIComponent(commentUuid)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
}

/** 댓글 삭제 (작성자 본인, 백엔드가 최종 확인. 답글이 있으면 자리만 남음) */
export async function deleteComment(commentUuid: string): Promise<void> {
  await serverApiRequest<void>(`/api/v1/comments/${encodeURIComponent(commentUuid)}`, {
    method: "DELETE",
  });
}

/** 불러오기에 실패했을 때 화면에 보일 문구. 서버 주소나 오류 내용은 화면에 내보내지 않습니다. */
export function getLoadErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 403) return "볼 수 있는 권한이 없어요.";
    if (error.status === 404) return "게시판을 찾을 수 없어요.";
    return "불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.";
  }
  // 응답을 받지 못함 (서버가 꺼져 있거나 주소가 틀림)
  return "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.";
}
