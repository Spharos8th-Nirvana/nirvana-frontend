import Link from "next/link";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import PageHero from "@/shared/components/layout/PageHero";
import SelectField from "@/shared/components/ui/SelectField";
import { isImageUrl } from "@/features/temple/utils/temple-images";

// 빌드할 때 백엔드를 부르지 않고, 요청이 올 때마다 새로 불러옵니다.
export const dynamic = "force-dynamic";

type TemplesPageProps = {
  searchParams: Promise<{
    region?: string;
    keyword?: string;
  }>;
};

export default async function TemplesPage({ searchParams }: TemplesPageProps) {
  const params = await searchParams;
  const region = params.region ?? "";
  const keyword = params.keyword ?? "";

  // 지역은 백엔드가 거르고, 검색어는 API에 없어 화면에서 이름·주소로 거릅니다.
  const [regionTemples, regions] = await Promise.all([getTemples(region), getRegions()]);
  const searchKeyword = keyword.trim().toLowerCase();
  const temples = searchKeyword
    ? regionTemples.filter(
        (temple) =>
          temple.name.toLowerCase().includes(searchKeyword) ||
          temple.address.toLowerCase().includes(searchKeyword),
      )
    : regionTemples;
  // 로그인했으면 사찰의 하트 상태를 불러옵니다. (못 불러오면 모두 빈 하트)
  const favoriteUuids = new Set(
    await getFavoritedUuids(
      "TEMPLE",
      temples.map((temple) => temple.templeUuid),
    ),
  );

  return (
    <main className="min-h-screen bg-white">
      {/* 메인 비주얼 */}
      <PageHero
        editorialTypography
        title="사찰 찾기"
        description="템플스테이, 명상, 요가, 사찰 음식, 문화 활동을 검색하고 예약하세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      {/* 검색 및 필터 */}
      <section className="px-5 pt-36 pb-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-section-title font-normal text-primary">
              조건으로 사찰 찾기
            </h2>

            <p className="font-section-description mt-3 text-sm text-muted">
              지역과 키워드로 원하는 사찰을 찾아보세요.
            </p>
          </div>

          <form
            action="/temples"
            method="GET"
            className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div className="flex items-center gap-3 rounded-lg border border-border px-5 py-2 transition-colors hover:border-primary">
              <span className="text-lg">♧</span>
              <SelectField
                variant="bare"
                name="region"
                aria-label="지역 선택"
                defaultValue={region}
                wrapperClassName="min-w-0 w-full"
                className="py-3 text-sm text-muted"
              >
                <option value="">전체 지역</option>
                {regions.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="flex items-center rounded-lg border border-border px-5 py-2">
              <input
                type="text"
                name="keyword"
                defaultValue={keyword}
                placeholder="키워드 검색"
                aria-label="키워드 검색"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-muted/70"
              />

              <button
                type="submit"
                aria-label="검색"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-white"
              >
                검색
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 사찰 목록 */}
      <section className="px-5 pb-24 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-xl font-section-title font-normal text-primary">사찰 목록</h2>

            <p className="text-sm text-muted">총 {temples.length}개</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {temples.map((temple) => (
              <div key={temple.templeUuid} className="group relative">
                {/* 하트는 링크 밖(형제)에 두어 따로 눌립니다. 버튼을 링크 안에 넣을 수 없기 때문입니다. */}
                <FavoriteButton
                  target={{
                    targetType: "TEMPLE",
                    targetUuid: temple.templeUuid,
                    name: temple.name,
                  }}
                  initialFavorited={favoriteUuids.has(temple.templeUuid)}
                />
                <Link href={`/temples/${temple.templeUuid}`} className="block">
                  {/* 이미지 영역: 대표 사진이 없으면 빈 칸 표시 */}
                  <div
                    className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-subtle bg-cover bg-center transition-all duration-300 group-hover:shadow-lg"
                    style={
                      isImageUrl(temple.thumbnailUrl)
                        ? { backgroundImage: `url("${temple.thumbnailUrl}")` }
                        : undefined
                    }
                  >
                    {!isImageUrl(temple.thumbnailUrl) && (
                      <span className="text-5xl text-sage-03">▧</span>
                    )}
                  </div>

                  {/* 사찰 정보 */}
                  <div className="px-2 pt-4">
                    <h3 className="text-base font-bold text-primary group-hover:font-extrabold">
                      {temple.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted">{temple.address}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {temples.length === 0 && (
            <p className="py-16 text-center text-sm text-muted">조건에 맞는 사찰이 없습니다.</p>
          )}

          {/* 페이지네이션 */}
          <div className="mt-16 flex items-center justify-center gap-5 text-sm text-primary">
            <span className="text-sage-03">〈</span>
            <span className="font-bold">1</span>
            <span className="text-muted/70">〉</span>
          </div>
        </div>
      </section>
    </main>
  );
}
