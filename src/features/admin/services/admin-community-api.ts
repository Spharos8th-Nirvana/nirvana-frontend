/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/services/admin-community-api.ts
 * 화면: 관리자 커뮤니티 관리 (/admin/community) — 카테고리 목록을 백엔드에서 받아 오기
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 백엔드 관리자 카테고리 API 를 **서버에서만** 부르는 함수입니다. (import "server-only" — 브라우저 묶음에 들어가면 빌드가 막음)
 * - 지금은 목록 조회 하나만 있습니다. 추가·수정·보관·복원(저장)은 관리자 로그인이 생긴 뒤 서버 액션으로 붙입니다.
 *   (팀 규칙 src/actions/README.md: 모든 Action 은 서버에서 인증·권한을 검증해야 함 → 지금은 검증할 로그인이 없음)
 *
 * [값의 출처 — API 문서 (노션 "커뮤니티 API 요청·응답·에러 정리", 메모 plans/63-community-api.md)]
 * - 주소: GET /api/v1/admin/boards/{boardCode}/categories — 보관된 것까지, sortOrder 순. ADMIN 만
 * - 응답: { success, data: [{ categoryUuid, name, sortOrder, active }], error }
 * - 헤더: X-User-Id(관리자 UUID) · X-Account-Type: ADMIN — 없으면 401/403
 * - 게시판 코드: COMMUNITY (PR #60 과 같음)
 *
 * [설정 (서버 전용 환경 변수 — 값은 .env.local 에, 저장소에 올리지 않음)]
 * - BACKEND_API_BASE_URL: 팀 공용. 백엔드(게이트웨이) 주소 (.env.example 에 있음)
 * - ADMIN_API_DEV_USER_ID: ★ 임시. 관리자 로그인이 없어서, 개발 중 X-User-Id 에 넣을 관리자 UUID.
 *     NEXT_PUBLIC_ 이 아니라 브라우저로 나가지 않음. 관리자 로그인이 생기면 로그인 정보로 바꾸고 이 변수는 없앱니다. (확인 필요)
 * - 둘 중 하나라도 없으면 API 를 부르지 않고 "설정 없음"을 알려, 화면은 임시 데이터로 갑니다.
 *
 * [작동 순서]
 * 1) page.tsx(서버)가 fetchAdminCategories() 를 부름
 * 2) 설정 확인 → 팀 공용 serverApiRequest 로 GET (Accept: application/json 은 공용 도구가 붙임)
 * 3) 응답 data 를 화면 모양(AdminBoardCategory)으로 바꿈: categoryUuid → id, 게시글 수는 없음
 * 4) 실패하면 상태 번호를 쉬운 말로 바꿔 { ok: false, reason } — 서버 오류 내용(error.code·traceId)은 화면에 보내지 않음
 *
 * [연결점]
 * - 가져다 쓰는 것: serverApiRequest · ApiError (src/lib/api/server-api-client.ts — 팀 공용, 쓰기만), AdminBoardCategory 타입
 * - 이 파일을 쓰는 곳: src/app/(admin)/admin/community/page.tsx
 * - 본보기: PR #60 src/features/community/api/community-api.ts (사용자 화면 읽기 — 관리자 주소는 안 부름)
 *
 * [Server only]
 * - 'use client' 없음. "server-only" 로 서버에서만 쓰이게 막았습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일이 브라우저 묶음에 들어가면 빌드를 멈추게 하는 표시 (환경 변수·헤더를 지키려고)
import "server-only";
// 요청이 올 때까지 기다리게 하는 Next.js 함수 (docs/04-functions/connection.md)
import { connection } from "next/server";
// 팀 공용 서버 호출 도구와 오류 모양 (쓰기만, 고치지 않음)
import { ApiError, serverApiRequest } from "@/lib/api/server-api-client";
// 화면이 쓰는 카테고리 모양
import type { AdminBoardCategory } from "@/features/admin/types/admin-community";

// 커뮤니티 게시판 코드 (DDL boardTypes.code, PR #60 과 같음)
const COMMUNITY_BOARD_CODE = "COMMUNITY";

// 백엔드 공통 응답 봉투 { success, data, error } (API 문서)
type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  error: unknown;
};

// 관리자 카테고리 한 개 (API 응답 그대로)
type AdminCategoryResponse = {
  categoryUuid: string;
  name: string;
  sortOrder: number;
  active: boolean;
};

/** 결과: 성공이면 목록, 실패면 쉬운 말 이유 (화면 아래 안내에 씀) */
export type AdminCategoriesResult =
  { ok: true; categories: AdminBoardCategory[] } | { ok: false; reason: string };

// 상태 번호 → 쉬운 말 (서버가 준 자세한 오류는 보내지 않음)
function reasonOf(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 403) return "관리자 권한이 확인되지 않았어요";
    if (error.status === 404) return "커뮤니티 게시판을 찾지 못했어요";
    return `서버가 요청을 처리하지 못했어요 (상태 ${error.status})`;
  }
  return "서버에 연결하지 못했어요";
}

/** 관리자 카테고리 목록 (보관 포함) — 설정이 없거나 실패하면 ok: false */
export async function fetchAdminCategories(): Promise<AdminCategoriesResult> {
  // 빌드할 때 미리 만들지 않고, 요청이 올 때마다 새로 부름.
  // (설정이 없는 채로 빌드하면 "임시 데이터" 화면이 굳어 버려, 나중에 설정을 넣어도 API 를 안 부르는 것을 막음)
  await connection();
  // 설정 확인: 둘 다 있어야 부름 (없으면 부르지 않고 이유만)
  const adminUserId = process.env.ADMIN_API_DEV_USER_ID;
  if (!process.env.BACKEND_API_BASE_URL || !adminUserId) {
    return { ok: false, reason: "API 설정(BACKEND_API_BASE_URL · ADMIN_API_DEV_USER_ID)이 없어요" };
  }

  try {
    const body = await serverApiRequest<ApiEnvelope<AdminCategoryResponse[]>>(
      `/api/v1/admin/boards/${COMMUNITY_BOARD_CODE}/categories`,
      {
        // 관리자 API 헤더 (API 문서). 값은 서버 환경 변수에서만
        headers: { "X-User-Id": adminUserId, "X-Account-Type": "ADMIN" },
      },
    );
    // 봉투가 실패이거나 data 가 목록이 아니면 실패로
    if (!body?.success || !Array.isArray(body.data)) {
      return { ok: false, reason: "서버 응답 모양이 예상과 달라요" };
    }
    // API → 화면 모양: categoryUuid 를 id 로. 게시글 수는 API 에 없어 비움
    const categories: AdminBoardCategory[] = body.data.map((item) => ({
      id: item.categoryUuid,
      name: item.name,
      active: item.active,
      sortOrder: item.sortOrder,
    }));
    return { ok: true, categories };
  } catch (error) {
    return { ok: false, reason: reasonOf(error) };
  }
}
