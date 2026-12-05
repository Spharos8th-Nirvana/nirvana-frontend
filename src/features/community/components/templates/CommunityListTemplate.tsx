import PageHero from "@/shared/components/layout/PageHero";
import type { CommunityNotice } from "@/features/community/data/community-notices";
import type {
  CommunityCategory,
  CommunityPostSummary,
  PageResponse,
} from "@/features/community/types/community";
import {
  buildCommunityListHref,
  type CommunityListQuery,
} from "@/features/community/utils/community-list-query";
import CommunityNavigation from "@/features/community/components/molecules/CommunityNavigation";
import CommunityPagination from "@/features/community/components/molecules/CommunityPagination";
import CommunityPostControls from "@/features/community/components/molecules/CommunityPostControls";
import CommunityPostTable from "@/features/community/components/organisms/CommunityPostTable";

type CommunityListTemplateProps = {
  query: CommunityListQuery;
  categories: CommunityCategory[];
  /** 불러온 글 목록. 불러오지 못했으면 null */
  postPage: PageResponse<CommunityPostSummary> | null;
  /** 불러오지 못했을 때 보일 문구 */
  errorMessage: string | null;
  pinnedNotices: CommunityNotice[];
};

export default function CommunityListTemplate({
  query,
  categories,
  postPage,
  errorMessage,
  pinnedNotices,
}: CommunityListTemplateProps) {
  const posts = postPage?.content ?? [];
  const firstNumber = postPage ? postPage.totalElements - postPage.page * postPage.size : 0;

  const emptyMessage =
    errorMessage ??
    (query.keyword
      ? "검색 결과가 없습니다."
      : query.category
        ? "해당 카테고리에 등록된 게시글이 없습니다."
        : "등록된 게시글이 없습니다.");

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <CommunityNavigation activePage="community" />

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-ink">커뮤니티</h1>
          <p className="mt-3 text-sm text-muted">마음을 나누고, 일상을 나누는 너바나의 이야기</p>
        </div>

        <CommunityPostControls categories={categories} query={query} />

        <CommunityPostTable
          pinnedNotices={pinnedNotices}
          posts={posts}
          firstNumber={firstNumber}
          emptyMessage={emptyMessage}
        />

        <CommunityPagination
          currentPage={query.page}
          totalPages={postPage?.totalPages ?? 0}
          hrefOf={(page) => buildCommunityListHref({ ...query, page })}
        />
      </section>
    </main>
  );
}
