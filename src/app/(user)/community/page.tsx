import CommunityListTemplate from "@/features/community/components/templates/CommunityListTemplate";
import {
  COMMUNITY_BOARD_CODE,
  getBoards,
  getCategories,
  getLoadErrorMessage,
  getPosts,
} from "@/features/community/api/community-api";
import { communityNotices } from "@/features/community/data/community-notices";
import type {
  CommunityCategory,
  CommunityPostSummary,
  PageResponse,
} from "@/features/community/types/community";
import {
  parseCommunityListQuery,
  toApiSort,
} from "@/features/community/utils/community-list-query";

type CommunityPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const query = parseCommunityListQuery(await searchParams);
  // 공지 게시판(NOTICE) 연결 전까지 고정 공지는 임시 데이터로 보여 줍니다.
  const pinnedNotices = communityNotices.filter((notice) => notice.isPinned);

  let categories: CommunityCategory[] = [];
  let postPage: PageResponse<CommunityPostSummary> | null = null;
  let errorMessage: string | null = null;
  let canWrite = false;

  try {
    const boards = await getBoards();
    const board = boards.find((item) => item.code === COMMUNITY_BOARD_CODE);

    if (!board) {
      errorMessage = "게시판이 아직 준비되지 않았어요.";
    } else if (!board.canRead) {
      errorMessage = "볼 수 있는 권한이 없어요.";
    } else {
      canWrite = board.canWrite;
      [categories, postPage] = await Promise.all([
        board.useCategory ? getCategories(board.code) : Promise.resolve([]),
        getPosts(board.code, {
          categoryUuid: query.category ?? undefined,
          keyword: query.keyword || undefined,
          sortBy: toApiSort(query.sort),
          page: query.page - 1,
        }),
      ]);
    }
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 게시글 목록을 불러오지 못했습니다.", String(error));
    errorMessage = getLoadErrorMessage(error);
  }

  return (
    <CommunityListTemplate
      query={query}
      categories={categories}
      postPage={postPage}
      errorMessage={errorMessage}
      pinnedNotices={pinnedNotices}
      canWrite={canWrite}
    />
  );
}
