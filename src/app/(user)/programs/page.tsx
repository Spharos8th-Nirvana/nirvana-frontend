import { searchProgramsAction } from "@/actions/program-list";
import ProgramFilter from "@/features/program/components/organisms/ProgramFilter";
import ProgramFilterSidebar from "@/features/program/components/organisms/ProgramFilterSidebar";
import ProgramSearchBar from "@/features/program/components/organisms/ProgramSearchBar";
import { parseProgramListFilters } from "@/features/program/utils/filter-options";
import { getRegions } from "@/features/temple/api/temple-api";
import PageHero from "@/shared/components/layout/PageHero";

type ProgramsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProgramsPage({ searchParams }: ProgramsPageProps) {
  const filters = parseProgramListFilters(await searchParams);

  // 첫 묶음만 불러오고, 나머지는 스크롤하면 이어서 불러옵니다.
  const [initialResult, regions] = await Promise.all([
    searchProgramsAction(filters, null),
    getRegions().catch(() => []),
  ]);
  // 조건이 바뀌면 목록·필터를 처음 상태로 다시 그립니다.
  const searchKey = JSON.stringify(filters);

  return (
    <main className="min-h-screen bg-background">
      <PageHero editorialTypography title="체험 프로그램 찾기" description="템플스테이, 명상, 요가, 사찰 음식, 문화 활동을 검색하고 예약하세요." image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg" />
      <div className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-10">
        <section className="px-1 pt-24 pb-10 md:px-3 md:pt-28 md:pb-12">
          <div className="text-center">
            <h2 className="text-3xl font-section-title font-normal text-primary">조건으로 체험 찾기</h2>
            <p className="font-section-description mt-3 text-sm text-muted">지역, 날짜, 인원, 가격, 1박/당일을 선택하세요.</p>
          </div>
          <div className="mt-8 md:mt-10">
            <ProgramSearchBar key={searchKey} initialValues={filters} collapsible />
          </div>
        </section>
        <section id="program-results" className="scroll-mt-24 grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10">
          <ProgramFilterSidebar key={`sidebar-${searchKey}`} filters={filters} />
          <ProgramFilter key={`results-${searchKey}`} initialResult={initialResult} filters={filters} regions={regions} />
        </section>
      </div>
    </main>
  );
}
