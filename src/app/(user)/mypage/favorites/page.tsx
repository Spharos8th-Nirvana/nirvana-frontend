import type { Metadata } from "next";
import Link from "next/link";
import { getMyFavorites } from "@/features/favorite/api/favorite-api";
import MyFavoritesTemplate from "@/features/favorite/components/templates/MyFavoritesTemplate";
import type { FavoriteCard } from "@/features/favorite/types/favorite";
import { toFavoriteCards, type FavoriteCatalogItem } from "@/features/favorite/utils/favorite";
import { getPrograms } from "@/features/program/api/program-api";
import { getRegions, getTemples } from "@/features/temple/api/temple-api";
import { isImageUrl } from "@/features/temple/utils/temple-images";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "즐겨찾기",
};

/** 즐겨찾기 대신 보여 줄 안내 (로그인 필요, 불러오기 실패) */
function FavoritesNotice({ message, showLogin }: { message: string; showLogin: boolean }) {
  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">즐겨찾기</h2>
      <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-muted">{message}</p>
        {showLogin && (
          <Link
            href={`/login?next=${encodeURIComponent("/mypage/favorites")}`}
            className={`${primaryButtonClassName} mt-6`}
          >
            로그인
          </Link>
        )}
      </div>
    </section>
  );
}

/**
 * 즐겨찾기 카드 만들기.
 * 즐겨찾기 API에는 대상 종류·uuid만 있어서, 사찰·프로그램 목록에서 이름·사진·한 줄(지역 / 사찰 이름)을 찾아 합칩니다.
 * 기능끼리 직접 가져오지 않도록 페이지에서 조립합니다.
 */
async function loadFavoriteCards(): Promise<FavoriteCard[]> {
  const [templeFavorites, programFavorites, temples, programs, regions] = await Promise.all([
    getMyFavorites("TEMPLE"),
    getMyFavorites("PROGRAM"),
    getTemples(),
    getPrograms(),
    getRegions(),
  ]);

  const regionNameByCode = new Map(regions.map((region) => [region.code, region.name]));
  const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));

  const templeCatalog = new Map<string, FavoriteCatalogItem>(
    temples.map((temple) => [
      temple.templeUuid,
      {
        name: temple.name,
        caption: regionNameByCode.get(temple.region) ?? "",
        imageUrl: isImageUrl(temple.thumbnailUrl) ? temple.thumbnailUrl : null,
      },
    ]),
  );
  const programCatalog = new Map<string, FavoriteCatalogItem>(
    programs.map((program) => [
      program.programUuid,
      {
        name: program.name,
        caption: templeByUuid.get(program.templeUuid)?.name ?? "",
        imageUrl: isImageUrl(program.thumbnailUrl) ? program.thumbnailUrl : null,
      },
    ]),
  );

  // 두 종류를 합쳐 최근에 즐겨찾기한 것부터 (탭에서 종류별로 나눠 보여 줌)
  return toFavoriteCards([...templeFavorites, ...programFavorites], {
    TEMPLE: templeCatalog,
    PROGRAM: programCatalog,
  }).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** 마이페이지 즐겨찾기 (서버에서 불러옴, 로그인 필요) */
export default async function MyFavoritesPage() {
  if (!(await getAccessToken())) {
    return <FavoritesNotice message="즐겨찾기는 로그인한 뒤 볼 수 있어요." showLogin />;
  }

  let favorites: FavoriteCard[];
  try {
    favorites = await loadFavoriteCards();
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
    console.error(
      "[favorite] 즐겨찾기를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    if (error instanceof ApiError && error.status === 401) {
      return <FavoritesNotice message="로그인이 끝났어요. 다시 로그인해 주세요." showLogin />;
    }
    return (
      <FavoritesNotice
        message="즐겨찾기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
        showLogin={false}
      />
    );
  }

  return <MyFavoritesTemplate favorites={favorites} />;
}
