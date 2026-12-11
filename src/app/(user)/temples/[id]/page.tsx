import { notFound } from "next/navigation";
import { getTemple } from "@/features/temple/api/temple-api";
import PageHero from "@/shared/components/layout/PageHero";
import TempleImageSlider from "@/features/temple/components/organisms/TempleImageSlider";
import TempleDetailTabs from "@/features/temple/components/organisms/TempleDetailTabs";
import { getPrograms } from "@/features/program/api/program-api";
import { toProgram } from "@/features/program/utils/program-mapper";
import { toTempleImages } from "@/features/temple/utils/temple-images";
import { getReviewListState } from "@/features/review/api/review-list-api";
import { buildReviewDetailHref, isReviewThumbnailUrl } from "@/features/review/utils/review-links";

/** 대표 사진이 없을 때 쓰는 상단 배경 */
const DEFAULT_HERO_IMAGE = "https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg";

type TempleDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export default async function TempleDetailPage({ params, searchParams }: TempleDetailPageProps) {
  const { id } = await params;
  const { tab } = await searchParams;

  const temple = await getTemple(id);

  if (!temple) {
    notFound();
  }
  const [programResponses, reviewList] = await Promise.all([
    getPrograms(temple.templeUuid),
    getReviewListState({ templeUuid: temple.templeUuid }),
  ]);
  const templePrograms = programResponses.map((program) => toProgram(program, temple));
  // 후기의 프로그램 이름은 이 사찰 프로그램 목록에서 찾습니다. (후기 목록에는 UUID만 옴)
  const programNames = new Map(templePrograms.map((program) => [program.id, program.name]));
  const reviews = reviewList.reviews.map((review) => ({
    id: review.postUuid,
    title: review.title,
    authorName: review.authorName,
    programName: programNames.get(review.programUuid) ?? "체험 프로그램",
    thumbnailUrl: isReviewThumbnailUrl(review.thumbnailUrl) ? review.thumbnailUrl : null,
    publishedAt: review.publishedAt,
    href: buildReviewDetailHref(review),
  }));
  const address = [temple.address, temple.addressDetail].filter(Boolean).join(" ");
  const images = toTempleImages(temple);

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title={temple.name}
        description={address}
        image={images.representative ?? DEFAULT_HERO_IMAGE}
      />

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <TempleImageSlider templeName={temple.name} images={images.slides} />

        <TempleDetailTabs
          templeId={temple.templeUuid}
          initialTab={tab}
          templeName={temple.name}
          address={address}
          phone={temple.contactNumber ?? ""}
          introduction={temple.introduction ?? ""}
          facilityImages={images.guide}
          // 아래는 API가 아직 없어 빈 값 (각 탭이 "준비 중" 안내를 보여 줌)
          directions=""
          programs={templePrograms}
          reviews={reviews}
          reviewsLoadFailed={reviewList.loadFailed}
          notices={[]}
        />
      </section>
    </main>
  );
}
