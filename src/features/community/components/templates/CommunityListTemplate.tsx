import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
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
  /** 목록 위에 보일 최신 공지 */
  notices: CommunityPostSummary[];
  /** 글쓰기 버튼을 보일지 (게시판 canWrite) */
  canWrite: boolean;
};

export default function CommunityListTemplate({
  query,
  categories,
  postPage,
  errorMessage,
  notices,
  canWrite,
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
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">커뮤니티</h1>
            <p className="mt-3 text-sm text-muted">마음을 나누고, 일상을 나누는 너바나의 이야기</p>
          </div>
          {canWrite && (
            <Link
              href="/community/write"
              className="bg-primary px-6 py-3 text-sm font-semibold !text-white transition-colors hover:bg-primary-hover"
            >
              글쓰기
            </Link>
          )}
        </div>

        <CommunityPostControls categories={categories} query={query} />

        <CommunityPostTable
          notices={notices}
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
