import { notFound } from "next/navigation";
import { getTempleBoardContentAction } from "@/actions/temple-board";
import { getTempleReviewContentAction } from "@/actions/temple-review";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getPrograms } from "@/features/program/api/program-api";
import { toProgram } from "@/features/program/utils/program-mapper";
import { getReviewListState } from "@/features/review/api/review-list-api";
import { buildReviewDetailHref, isReviewThumbnailUrl } from "@/features/review/utils/review-links";
import { getRegions, getTemple } from "@/features/temple/api/temple-api";
import { getTempleBoardSections } from "@/features/temple/api/temple-board-api";
import TempleDetailTemplate from "@/features/temple/components/templates/TempleDetailTemplate";
import type { BoardContentResult, TempleBoardItem } from "@/features/temple/types/temple-detail";
import { toTempleImages } from "@/features/temple/utils/temple-images";
import { formatWon } from "@/shared/utils/format";
import { formatDate } from "@/shared/utils/format-date";

/** 후기 목록 한 페이지에 보여 줄 수 (데스크톱 왼쪽 목록) */
const REVIEW_PAGE_SIZE = 5;
/** 대표 후기 한 문장의 최대 글자 수 */
const FEATURED_QUOTE_LENGTH = 120;

type TempleDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reviewPage?: string }>;
};

/** 지역 이름 (못 불러와도 화면은 보여 줌) */
async function getRegionName(regionCode: string): Promise<string> {
  try {
    const regions = await getRegions();
    return regions.find((region) => region.code === regionCode)?.name ?? "";
  } catch {
    return "";
  }
}

/** 첫 문단을 대표 한 문장으로 (너무 길면 줄임) */
function toFeaturedQuote(content: BoardContentResult | undefined): string | null {
  if (!content?.ok) return null;
  const first = content.blocks.find((block) => block.kind === "text");
  if (!first || first.kind !== "text") return null;
  const text = first.text.replace(/\s+/g, " ").trim();
  return text.length > FEATURED_QUOTE_LENGTH ? `${text.slice(0, FEATURED_QUOTE_LENGTH)}…` : text;
}

/**
 * 사찰 상세 (/temples/[id]): 사찰·지역·프로그램·후기·찜 상태를 서버에서 불러와 새 화면에 넘깁니다.
 * 후기 본문은 목록 API에 없어서, 처음 보이는 후기(대표 문장·첫 글)만 여기서 미리 불러오고 나머지는 고를 때 불러옵니다.
 * 사찰 게시판(공지 등)도 같은 방식으로, 탭마다 첫 글 본문만 미리 불러옵니다.
 */
export default async function TempleDetailPage({ params, searchParams }: TempleDetailPageProps) {
  const { id } = await params;
  const { reviewPage } = await searchParams;

  const temple = await getTemple(id);
  if (!temple) {
    notFound();
  }

  const [programResponses, reviewList, regionName, favoritedUuids, boardSections] =
    await Promise.all([
      getPrograms(temple.templeUuid),
      getReviewListState({ templeUuid: temple.templeUuid }),
      getRegionName(temple.region),
      getFavoritedUuids("TEMPLE", [temple.templeUuid]),
      getTempleBoardSections(temple.templeUuid),
    ]);

  const templePrograms = programResponses.map((program) => toProgram(program, temple));
  // 후기의 프로그램 이름은 이 사찰 프로그램 목록에서 찾습니다. (후기 목록에는 UUID만 옴)
  const programNames = new Map(templePrograms.map((program) => [program.id, program.name]));
  const reviewItems: TempleBoardItem[] = reviewList.reviews.map((review) => ({
    id: review.postUuid,
    title: review.title,
    meta: [
      review.authorName,
      formatDate(review.publishedAt),
      programNames.get(review.programUuid) ?? "체험 프로그램",
    ].join(" · "),
    thumb: isReviewThumbnailUrl(review.thumbnailUrl) ? review.thumbnailUrl : null,
    href: buildReviewDetailHref(review),
  }));

  // 처음 보이는 후기: 대표 문장(첫 후기)과 데스크톱 오른쪽 첫 글(주소의 페이지 첫 글)
  const pageNumber = Number(reviewPage ?? "1");
  const pageCount = Math.max(1, Math.ceil(reviewItems.length / REVIEW_PAGE_SIZE));
  const initialPage =
    Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= pageCount ? pageNumber : 1;
  const preloadIds = [
    ...new Set(
      [reviewItems[0]?.id, reviewItems[(initialPage - 1) * REVIEW_PAGE_SIZE]?.id].filter(
        (value): value is string => Boolean(value),
      ),
    ),
  ];
  const preloaded = await Promise.all(
    preloadIds.map((postUuid) => getTempleReviewContentAction(postUuid)),
  );
  const initialContents = Object.fromEntries(
    preloadIds.map((postUuid, index) => [postUuid, preloaded[index]]),
  );
  const featuredReview = reviewList.reviews[0];
  const featuredQuote = featuredReview
    ? toFeaturedQuote(initialContents[featuredReview.postUuid])
    : null;

  // 사찰 게시판: 탭마다 첫 글(데스크톱 오른쪽에 처음 보이는 글)의 본문만 미리 불러옵니다.
  const boards = await Promise.all(
    boardSections.map(async (section) => {
      const firstPostUuid = section.posts[0].postUuid;
      return {
        boardCode: section.boardCode,
        name: section.name,
        items: section.posts.map((post): TempleBoardItem => ({
          id: post.postUuid,
          title: post.title,
          meta: `${post.authorName} · ${formatDate(post.publishedAt)}`,
          thumb: null,
          href: `/temples/${encodeURIComponent(temple.templeUuid)}/notices/${encodeURIComponent(post.postUuid)}`,
        })),
        initialContents: { [firstPostUuid]: await getTempleBoardContentAction(firstPostUuid) },
      };
    }),
  );

  const address = [temple.address, temple.addressDetail].filter(Boolean).join(" ");
  const images = toTempleImages(temple);
  // 대표 사진은 첫 화면에, 나머지 소개 사진은 사찰 이야기 아래 풍경 사진으로
  const coverImage = images.representative ?? images.slides[0] ?? null;
  const scenes = images.slides.filter((src) => src !== coverImage);

  return (
    <TempleDetailTemplate
      hero={{
        templeUuid: temple.templeUuid,
        name: temple.name,
        regionName,
        address,
        coverImage,
        initialFavorited: favoritedUuids.includes(temple.templeUuid),
      }}
      story={{ templeName: temple.name, introduction: temple.introduction?.trim() ?? "", scenes }}
      programs={templePrograms.map((program) => ({
        id: program.id,
        name: program.name,
        category: program.category,
        image: program.image,
        stay: program.nights > 0 ? `${program.nights}박 ${program.nights + 1}일` : "당일",
        price: `성인 ${formatWon(program.adultPrice)}`,
      }))}
      reviews={{
        items: reviewItems,
        loadFailed: reviewList.loadFailed,
        initialPage,
        initialContents,
        featured:
          featuredReview && featuredQuote
            ? {
                quote: featuredQuote,
                meta: `${featuredReview.authorName} · ${formatDate(featuredReview.publishedAt)}`,
              }
            : null,
      }}
      boards={boards}
      visit={{
        templeName: temple.name,
        address,
        phone: temple.contactNumber ?? "",
        facilities: temple.facilities?.trim() ?? "",
        facilityImages: images.guide,
      }}
    />
  );
}
