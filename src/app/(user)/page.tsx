import { HeroSection } from "@/features/home/components/organisms/HeroSection";
import { PopularPrograms } from "@/features/home/components/organisms/PopularPrograms";
import { RecommendedTemples } from "@/features/home/components/organisms/RecommendedTemples";
import { CalmJourneyExperiences } from "@/features/home/components/organisms/CalmJourneyExperiences";
import { CommunityPostcards } from "@/features/home/components/organisms/CommunityPostcards";
import { GrainInterlude } from "@/features/home/components/organisms/SectionInterlude";
import { NoticeEvents } from "@/features/home/components/organisms/NoticeEvents";
import { getMyAccount } from "@/features/auth/api/login-api";
import {
  COMMUNITY_BOARD_CODE,
  getPosts,
  NOTICE_BOARD_CODE,
} from "@/features/community/api/community-api";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getMyPassport } from "@/features/passport/api/passport-api";
import HomePassportPeek from "@/features/passport/components/organisms/HomePassportPeek";
import { getPassportPeek } from "@/features/passport/utils/passport";
import { getPrograms, getProgramStatsByTemple } from "@/features/program/api/program-api";
import ProgramSearchBar from "@/features/program/components/organisms/ProgramSearchBar";
import { toProgram } from "@/features/program/utils/program-mapper";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import type { TempleSummaryResponse } from "@/features/temple/types/temple";
import { isImageUrl } from "@/features/temple/utils/temple-images";
import { getProvinceNameTranslator } from "@/i18n/province-names";
import { getTempleProgramSummary } from "@/features/temple/utils/temple-program-summary";
import { getKoreaRegionGroup } from "@/shared/data/korea-map";

// 빌드할 때 백엔드를 부르지 않고, 요청이 올 때마다 새로 불러옵니다.
export const dynamic = "force-dynamic";

/** 홈에 보여 줄 개수. 인기·추천 API가 없어 목록 앞에서부터 보여 줍니다. */
const HOME_PROGRAM_COUNT = 6;
const HOME_TEMPLE_COUNT = 3;
const HOME_STORY_COUNT = 3;
const HOME_NOTICE_COUNT = 4;

/** 홈은 사찰·프로그램을 못 불러와도 나머지 화면은 보여 주도록 빈 목록으로 바꿉니다. */
async function getHomeData() {
  try {
    // 사찰별 체험 수·종류, 지역 이름은 못 불러와도 홈은 보여 줍니다. (카드의 그 줄만 숨김)
    const [programResponses, temples, programStats, regions, provinceName] = await Promise.all([
      getPrograms(),
      getTemples(),
      getProgramStatsByTemple().catch(() => null),
      getRegions().catch(() => []),
      getProvinceNameTranslator(),
    ]);
    const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));
    const regionNames = new Map(
      regions.map((region) => [region.code, provinceName(region.code, region.name)]),
    );

    return {
      programs: programResponses
        .slice(0, HOME_PROGRAM_COUNT)
        .map((program) => toProgram(program, templeByUuid.get(program.templeUuid))),
      // 추천 사찰은 사찰 찾기와 같은 카드로 보여 주므로, 같은 모양(ExplorerTemple)으로 맞춥니다.
      temples: temples.slice(0, HOME_TEMPLE_COUNT).map((temple) => {
        const programSummary = getTempleProgramSummary(programStats, temple.templeUuid);
        return {
          templeUuid: temple.templeUuid,
          name: temple.name,
          regionGroup: getKoreaRegionGroup(temple.region),
          regionName: regionNames.get(temple.region) ?? "",
          address: temple.address,
          status: temple.status,
          programCount: programSummary.count,
          programCategories: programSummary.categories,
          thumbnailUrl: isImageUrl(temple.thumbnailUrl) ? temple.thumbnailUrl : null,
        };
      }),
      // 패스포트 간단 보기의 전체 사찰 수·지역에 씁니다.
      allTemples: temples,
    };
  } catch {
    return { programs: [], temples: [], allTemples: [] };
  }
}

/**
 * 홈 커뮤니티(좋아요순)와 공지(최신순) 글. 못 불러오면 그 섹션만 null로 넘겨 안내 문구를 보여 줍니다.
 */
async function getHomeBoardPosts() {
  const [stories, notices] = await Promise.all([
    getPosts(COMMUNITY_BOARD_CODE, { sortBy: "LIKES", page: 0, size: HOME_STORY_COUNT })
      .then((page) => page.content)
      .catch(() => null),
    getPosts(NOTICE_BOARD_CODE, { sortBy: "LATEST", page: 0, size: HOME_NOTICE_COUNT })
      .then((page) => page.content)
      .catch(() => null),
  ]);
  return { stories, notices };
}

/**
 * 홈 패스포트 간단 보기. 로그인하지 않았거나 불러오지 못하면 null (버튼을 보여 주지 않음)
 * 헤더와 같은 기준(내 계정 확인)으로 로그인을 판단해, 토큰 쿠키만 남은 경우에는 보이지 않습니다.
 */
async function getHomePassportPeek(temples: TempleSummaryResponse[]) {
  if (temples.length === 0 || !(await getMyAccount())) return null;

  try {
    return getPassportPeek(await getMyPassport(temples));
  } catch {
    return null;
  }
}

export default async function HomePage() {
  // 커뮤니티·공지 글과 내 계정 확인은 사찰·프로그램 목록이 필요 없어 처음부터 함께 시작합니다.
  // (화면을 만드는 서버가 백엔드와 멀리 있으면 조회를 하나씩 기다릴 때마다 시간이 쌓입니다.)
  const boardPostsPromise = getHomeBoardPosts();
  void getMyAccount();
  const { programs, temples, allTemples } = await getHomeData();
  // 로그인했으면 인기 체험·추천 사찰의 하트 상태와 패스포트를 함께 불러옵니다. (못 불러오면 빈 하트·버튼 숨김)
  const [favoriteProgramUuids, favoriteTempleUuids, passportPeek, { stories, notices }] =
    await Promise.all([
      getFavoritedUuids(
        "PROGRAM",
        programs.map((program) => program.id),
      ),
      getFavoritedUuids(
        "TEMPLE",
        temples.map((temple) => temple.templeUuid),
      ),
      getHomePassportPeek(allTemples),
      boardPostsPromise,
    ]);

  return (
    <main>
      <HeroSection />
      <section className="bg-background px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-5xl">
          <ProgramSearchBar />
        </div>
      </section>
      <RecommendedTemples
        temples={temples.map((temple) => ({
          ...temple,
          favorited: favoriteTempleUuids.includes(temple.templeUuid),
        }))}
      />
      <CalmJourneyExperiences firstSceneThreshold={0.45} compactIntro />
      <PopularPrograms programs={programs} favoriteProgramUuids={favoriteProgramUuids} />
      <GrainInterlude compactCopy />
      <CommunityPostcards posts={stories} />
      <NoticeEvents notices={notices} />
      {passportPeek && <HomePassportPeek peek={passportPeek} />}
    </main>
  );
}
