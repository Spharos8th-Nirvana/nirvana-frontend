import "server-only";

import { serverApiData, type PageResponse } from "@/lib/api/api-response";
import { ApiError } from "@/lib/api/server-api-client";
import type {
  TempleBoardPost,
  TempleBoardSection,
  TempleBoardTab,
} from "@/features/temple/types/temple-board";

/** 탭 하나에서 불러올 글 수 (최신순) */
const POST_PAGE_SIZE = 50;

/** 사찰 게시판 탭 목록 (운영 중인 탭만). 로그인 필요 없음 */
export async function getTempleBoardTabs(templeUuid: string): Promise<TempleBoardTab[]> {
  return serverApiData<TempleBoardTab[]>(
    `/api/v1/temple-board-tabs/${encodeURIComponent(templeUuid)}`,
  );
}

/** 탭의 글 목록 (최신순, 최대 50개). 본문은 없고 글 상세 API로 따로 불러옵니다. */
export async function getTempleBoardPosts(
  templeUuid: string,
  boardCode: string,
): Promise<TempleBoardPost[]> {
  const page = await serverApiData<PageResponse<TempleBoardPost>>(
    `/api/v1/temple-board-tabs/${encodeURIComponent(templeUuid)}/${encodeURIComponent(boardCode)}/posts?size=${POST_PAGE_SIZE}`,
  );
  return page.content;
}

/**
 * 사찰 상세에 보여 줄 게시판들 (글이 있는 탭만, 탭 순서 그대로).
 * 못 불러오면 빈 목록이라 화면에서 게시판 구역이 빠집니다.
 */
export async function getTempleBoardSections(templeUuid: string): Promise<TempleBoardSection[]> {
  try {
    const tabs = await getTempleBoardTabs(templeUuid);
    const sections = await Promise.all(
      tabs.map(async (tab) => ({
        ...tab,
        posts: await getTempleBoardPosts(templeUuid, tab.boardCode),
      })),
    );
    return sections.filter((section) => section.posts.length > 0);
  } catch (error) {
    // 401: 게이트웨이가 아직 로그인하지 않은 조회를 막고 있습니다(공개 경로 추가 요청함).
    // 로그인하지 않은 방문마다 생기는 예상된 경우라 로그를 남기지 않습니다.
    if (!(error instanceof ApiError && error.status === 401)) {
      // 서버 터미널에만 남깁니다. (서버 주소·사찰 번호는 남기지 않음)
      console.error(
        "[temple] 사찰 게시판을 불러오지 못했습니다.",
        error instanceof ApiError
          ? { status: error.status, code: error.code }
          : { name: error instanceof Error ? error.name : typeof error },
      );
    }
    return [];
  }
}
