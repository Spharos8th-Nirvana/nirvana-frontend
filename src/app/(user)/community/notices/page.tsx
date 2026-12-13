import PageHero from "@/shared/components/layout/PageHero";
import {
  getLoadErrorMessage,
  getPosts,
  NOTICE_BOARD_CODE,
} from "@/features/community/api/community-api";
import CommunityNavigation from "@/features/community/components/molecules/CommunityNavigation";
import CommunityPagination from "@/features/community/components/molecules/CommunityPagination";
import CommunityNoticeList from "@/features/community/components/organisms/CommunityNoticeList";
import type { CommunityPostSummary, PageResponse } from "@/features/community/types/community";

type CommunityNoticesPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

/** 주소의 쪽 번호 (1부터). 잘못된 값이면 1 */
function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function noticesHref(page: number): string {
  return page > 1 ? `/community/notices?page=${page}` : "/community/notices";
}

export default async function CommunityNoticesPage({ searchParams }: CommunityNoticesPageProps) {
  const page = parsePage((await searchParams).page);

  let noticePage: PageResponse<CommunityPostSummary> | null = null;
  let errorMessage: string | null = null;

  try {
    noticePage = await getPosts(NOTICE_BOARD_CODE, { sortBy: "LATEST", page: page - 1 });
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 공지 목록을 불러오지 못했습니다.", String(error));
    errorMessage = getLoadErrorMessage(error);
  }

  const firstNumber = noticePage ? noticePage.totalElements - noticePage.page * noticePage.size : 0;

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="공지사항"
        description="너바나의 새로운 소식과 중요한 안내를 확인하세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <CommunityNavigation activePage="notices" />

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="mb-10">
          <h1 className="font-section-title text-2xl font-normal text-primary sm:text-[28px]">
            공지사항
          </h1>
          <p className="mt-3 font-section-description text-sm text-muted">
            너바나의 소식과 중요한 안내를 확인해 보세요.
          </p>
        </div>
        <CommunityNoticeList
          notices={noticePage?.content ?? []}
          firstNumber={firstNumber}
          emptyMessage={errorMessage ?? "등록된 공지사항이 없습니다."}
        />
        <CommunityPagination
          currentPage={page}
          totalPages={noticePage?.totalPages ?? 0}
          hrefOf={noticesHref}
        />
      </section>
    </main>
  );
}
