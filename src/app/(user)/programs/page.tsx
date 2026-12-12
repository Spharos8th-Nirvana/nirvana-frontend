import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getProgramLanguageSupport, getProgramSchedulesForSearch, getPrograms } from "@/features/program/api/program-api";
import ProgramFilter from "@/features/program/components/organisms/ProgramFilter";
import ProgramFilterSidebar from "@/features/program/components/organisms/ProgramFilterSidebar";
import ProgramResultsSearch from "@/features/program/components/organisms/ProgramResultsSearch";
import { regionGroupOptions, regionNamesByGroup, toProgramSort } from "@/features/program/utils/filter-options";
import { toProgram } from "@/features/program/utils/program-mapper";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import PageHero from "@/shared/components/layout/PageHero";
import type { ProgramCategoryCode } from "@/features/program/types/program";

type SearchParam = string | string[] | undefined;
type ProgramsPageProps = {
  searchParams: Promise<Record<string, SearchParam>>;
};

function values(value: SearchParam): string[] {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

async function mapWithConcurrency<T, R>(items: T[], concurrency: number, mapper: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await mapper(items[index]);
    }
  }));
  return results;
}

export default async function ProgramsPage({ searchParams }: ProgramsPageProps) {
  const params = await searchParams;
  const keyword = values(params.keyword)[0] ?? "";
  const date = values(params.date)[0] ?? "";
  const people = Number(values(params.people)[0] ?? "0");
  const nights = values(params.nights)[0] ?? "";
  const categories = values(params.category) as ProgramCategoryCode[];
  const selectedRegions = values(params.region);
  const languageOnly = values(params.language)[0] === "1";
  const sort = toProgramSort(values(params.sort)[0]);

  const [programResponses, temples, regions] = await Promise.all([getPrograms(), getTemples(), getRegions()]);
  const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));
  const programs = programResponses.map((program) => toProgram(program, templeByUuid.get(program.templeUuid)));
  const selectedRegionCodes = new Set(regions
    .filter((region) => selectedRegions.some((group) => regionNamesByGroup[group as (typeof regionGroupOptions)[number]]?.includes(region.name)))
    .map((region) => region.code));
  const searchKeyword = keyword.trim().toLocaleLowerCase("ko-KR");

  let results = programs.filter((program) => {
    const matchesKeyword = !searchKeyword || program.name.toLocaleLowerCase("ko-KR").includes(searchKeyword) || program.temple.toLocaleLowerCase("ko-KR").includes(searchKeyword);
    return matchesKeyword &&
      (!categories.length || categories.includes(program.categoryCode)) &&
      (!selectedRegions.length || selectedRegionCodes.has(program.templeRegionCode)) &&
      (!nights || (nights === "0" ? program.nights === 0 : program.nights >= Number(nights)));
  });

  if (languageOnly) {
    const languageMatches = await mapWithConcurrency(results, 5, async (program) => {
      try {
        return await getProgramLanguageSupport(program.id);
      } catch {
        return false;
      }
    });
    results = results.filter((_, index) => languageMatches[index]);
  }

  let peopleFilterUnavailable = false;
  if (date || people > 0) {
    const scheduleResults = await mapWithConcurrency(results, 5, async (program) => {
      const scheduleData = await getProgramSchedulesForSearch(program.id, people > 0, date || undefined);
      const matchingSchedules = scheduleData.schedules.filter((schedule) => schedule.status === "ACTIVE" && (!date || schedule.operationStartDate === date));
      if (!matchingSchedules.length) return { matches: false, availabilityUnavailable: false };
      if (people <= 0 || !scheduleData.availability) return { matches: true, availabilityUnavailable: people > 0 };
      return {
        matches: matchingSchedules.some((schedule) => scheduleData.availability?.some((availability) => availability.scheduleUuid === schedule.scheduleUuid && availability.remainingSeats >= people)),
        availabilityUnavailable: false,
      };
    });
    peopleFilterUnavailable = scheduleResults.some((item) => item.availabilityUnavailable);
    results = results.filter((_, index) => scheduleResults[index].matches);
  }

  // 로그인했으면 결과 프로그램의 하트 상태를 불러옵니다. (못 불러오면 모두 빈 하트)
  const favoriteProgramUuids = await getFavoritedUuids("PROGRAM", results.map((program) => program.id));
  const searchKey = JSON.stringify({ keyword, date, people, nights, categories, selectedRegions, languageOnly, sort });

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
            <ProgramResultsSearch key={searchKey} initialValues={{ keyword, date, people: Number.isFinite(people) ? people : 0, nights, categories, regions: selectedRegions, languageOnly, sort }} />
          </div>
        </section>
        <section id="program-results" className="scroll-mt-24 grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10">
          <ProgramFilterSidebar key={`sidebar-${searchKey}`} keyword={keyword} date={date} people={values(params.people)[0] ?? ""} sort={sort} nights={nights} categories={categories} regions={selectedRegions} languageOnly={languageOnly} />
          <ProgramFilter key={`results-${searchKey}`} programs={results} favoriteProgramUuids={favoriteProgramUuids} regions={regions} peopleFilterUnavailable={peopleFilterUnavailable} />
        </section>
      </div>
    </main>
  );
}
