import { HeroSection } from "@/features/home/components/organisms/HeroSection";
import { PopularPrograms } from "@/features/home/components/organisms/PopularPrograms";
import { RecommendedTemples } from "@/features/home/components/organisms/RecommendedTemples";
import { CommunityStories } from "@/features/home/components/organisms/CommunityStories";
import { GrainInterlude } from "@/features/home/components/organisms/SectionInterlude";
import { NoticeEvents } from "@/features/home/components/organisms/NoticeEvents";
import { getMyAccount } from "@/features/auth/api/login-api";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getMyPassport } from "@/features/passport/api/passport-api";
import HomePassportPeek from "@/features/passport/components/organisms/HomePassportPeek";
import { getPassportPeek } from "@/features/passport/utils/passport";
import { getPrograms } from "@/features/program/api/program-api";
import ProgramSearchBar from "@/features/program/components/organisms/ProgramSearchBar";
import { toProgram } from "@/features/program/utils/program-mapper";
import { getTemples } from "@/features/temple/api/temple-api";

// 빌드할 때 백엔드를 부르지 않고, 요청이 올 때마다 새로 불러옵니다.
export const dynamic = "force-dynamic";

/** 홈에 보여 줄 개수. 인기·추천 API가 없어 목록 앞에서부터 보여 줍니다. */
const HOME_PROGRAM_COUNT = 6;
const HOME_TEMPLE_COUNT = 3;

/** 홈은 사찰·프로그램을 못 불러와도 나머지 화면은 보여 주도록 빈 목록으로 바꿉니다. */
async function getHomeData() {
  try {
    const [programResponses, temples] = await Promise.all([getPrograms(), getTemples()]);
    const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));

    return {
      programs: programResponses
        .slice(0, HOME_PROGRAM_COUNT)
        .map((program) => toProgram(program, templeByUuid.get(program.templeUuid))),
      temples: temples.slice(0, HOME_TEMPLE_COUNT),
    };
  } catch {
    return { programs: [], temples: [] };
  }
}

/**
 * 홈 패스포트 간단 보기. 로그인하지 않았거나 불러오지 못하면 null (버튼을 보여 주지 않음)
 * 헤더와 같은 기준(내 계정 확인)으로 로그인을 판단해, 토큰 쿠키만 남은 경우에는 보이지 않습니다.
 */
async function getHomePassportPeek() {
  if (!(await getMyAccount())) return null;

  try {
    return getPassportPeek(await getMyPassport());
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const { programs, temples } = await getHomeData();
  // 로그인했으면 인기 체험의 하트 상태를 불러옵니다. (못 불러오면 모두 빈 하트)
  const favoriteProgramUuids = await getFavoritedUuids(
    "PROGRAM",
    programs.map((program) => program.id),
  );
  const passportPeek = await getHomePassportPeek();

  return (
    <main>
      <HeroSection />
      <section className="bg-background px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-5xl">
          <ProgramSearchBar />
        </div>
      </section>
      <PopularPrograms programs={programs} favoriteProgramUuids={favoriteProgramUuids} />
      <RecommendedTemples temples={temples} />
      <GrainInterlude compactCopy />
      <CommunityStories />
      <NoticeEvents />
      {passportPeek && <HomePassportPeek peek={passportPeek} />}
    </main>
  );
}
