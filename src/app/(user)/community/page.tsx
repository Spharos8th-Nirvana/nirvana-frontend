import CommunityListTemplate from "@/features/community/components/templates/CommunityListTemplate";
import {
  COMMUNITY_BOARD_CODE,
  getBoards,
  getCategories,
  getLoadErrorMessage,
  getPosts,
  NOTICE_BOARD_CODE,
} from "@/features/community/api/community-api";
import type {
  CommunityCategory,
  CommunityPostSummary,
  PageResponse,
} from "@/features/community/types/community";
import {
  parseCommunityListQuery,
  toApiSort,
} from "@/features/community/utils/community-list-query";

/** 목록 위에 보일 최신 공지 수. 공지 고정 기능이 아직 없어 최신 공지를 보여 줍니다. */
const TOP_NOTICE_COUNT = 3;

type CommunityPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const query = parseCommunityListQuery(await searchParams);

  let categories: CommunityCategory[] = [];
  let postPage: PageResponse<CommunityPostSummary> | null = null;
  let notices: CommunityPostSummary[] = [];
  let errorMessage: string | null = null;
  let canWrite = false;

  try {
    const [boards, noticePage] = await Promise.all([
      getBoards(),
      // 공지는 못 불러와도 글 목록은 보여 줍니다.
      getPosts(NOTICE_BOARD_CODE, { sortBy: "LATEST", page: 0, size: TOP_NOTICE_COUNT }).catch(
        (error: unknown) => {
          console.error("[community] 공지를 불러오지 못했습니다.", String(error));
          return null;
        },
      ),
    ]);
    notices = noticePage?.content ?? [];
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
      notices={notices}
      canWrite={canWrite}
    />
  );
}
