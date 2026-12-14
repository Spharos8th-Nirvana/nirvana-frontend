import { searchProgramsAction } from "@/actions/program-list";
import ProgramFilter from "@/features/program/components/organisms/ProgramFilter";
import ProgramFilterSidebar from "@/features/program/components/organisms/ProgramFilterSidebar";
import ProgramSearchBar from "@/features/program/components/organisms/ProgramSearchBar";
import { parseProgramListFilters } from "@/features/program/utils/filter-options";
import { getRegions } from "@/features/temple/api/temple-api";
import { getProvinceNameTranslator } from "@/i18n/province-names";
import PageHero from "@/shared/components/layout/PageHero";
import { getTranslations } from "next-intl/server";

type ProgramsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProgramsPage({ searchParams }: ProgramsPageProps) {
  const filters = parseProgramListFilters(await searchParams);

  // 첫 묶음만 불러오고, 나머지는 스크롤하면 이어서 불러옵니다.
  const [initialResult, backendRegions, provinceName, t] = await Promise.all([
    searchProgramsAction(filters, null),
    getRegions().catch(() => []),
    getProvinceNameTranslator(),
    getTranslations("Programs"),
  ]);
  // 카드의 시·도 이름을 지금 언어로 바꿉니다. (영어에 없는 코드는 받은 이름 그대로)
  const regions = backendRegions.map((region) => ({
    ...region,
    name: provinceName(region.code, region.name),
  }));
  // 조건이 바뀌면 목록·필터를 처음 상태로 다시 그립니다.
  const searchKey = JSON.stringify(filters);

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title={t("heroTitle")}
        description={t("heroDescription")}
        image="/images/hero/program.jpg"
      />
      <div className="mx-auto w-full max-w-[1280px] px-5 pb-16 md:px-10">
        <section className="px-1 pt-14 pb-16 md:px-3 md:pt-16 md:pb-20">
          <ProgramSearchBar key={searchKey} initialValues={filters} collapsible />
        </section>
        <section
          id="program-results"
          className="scroll-mt-24 grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10"
        >
          <ProgramFilterSidebar key={`sidebar-${searchKey}`} filters={filters} />
          <ProgramFilter
            key={`results-${searchKey}`}
            initialResult={initialResult}
            filters={filters}
            regions={regions}
          />
        </section>
      </div>
    </main>
  );
}
