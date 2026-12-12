import Link from "next/link";
import type { ComponentProps } from "react";
import { getTempleBoardContentAction } from "@/actions/temple-board";
import { getTempleReviewContentAction } from "@/actions/temple-review";
import DiamondMark from "@/features/temple/components/atoms/DiamondMark";
import { ArrowIcon } from "@/features/temple/components/atoms/TempleIcons";
import TempleSectionNav from "@/features/temple/components/molecules/TempleSectionNav";
import TempleBoard from "@/features/temple/components/organisms/TempleBoard";
import TempleDetailHero from "@/features/temple/components/organisms/TempleDetailHero";
import TempleProgramStrip from "@/features/temple/components/organisms/TempleProgramStrip";
import TempleStory from "@/features/temple/components/organisms/TempleStory";
import TempleVisit from "@/features/temple/components/organisms/TempleVisit";
import type {
  BoardContentResult,
  TempleBoardItem,
  TempleProgramTile,
  TempleSectionNavItem,
} from "@/features/temple/types/temple-detail";
import {
  PRESSABLE,
  SECTION_DESCRIPTION,
  SECTION_TITLE,
} from "@/features/temple/utils/temple-detail-style";

type TempleDetailTemplateProps = {
  hero: ComponentProps<typeof TempleDetailHero>;
  story: ComponentProps<typeof TempleStory>;
  programs: TempleProgramTile[];
  reviews: {
    items: TempleBoardItem[];
    loadFailed: boolean;
    initialPage: number;
    initialContents: Record<string, BoardContentResult>;
    /** 대표 후기 한 문장 (첫 후기 본문의 첫 문단). 없으면 빼고 목록만 */
    featured: { quote: string; meta: string } | null;
  };
  /** 사찰 게시판(공지 등). 글이 있는 탭만, 없으면 빈 목록 */
  boards: {
    boardCode: string;
    name: string;
    items: TempleBoardItem[];
    initialContents: Record<string, BoardContentResult>;
  }[];
  visit: ComponentProps<typeof TempleVisit>;
};

/**
 * 사찰 상세: 위에서 아래로 읽는 한 페이지.
 * 첫 화면 → 사찰 이야기 → 머물며 해 보기 → 다녀온 분들의 이야기 → 사찰 소식 → 오시는 길 + 아래 떠 있는 목차.
 * 내용이 없는 구역은 보여 주지 않고 목차에서도 뺍니다.
 * 사찰 소식은 사찰 게시판 탭(공지 등)마다 후기와 같은 목록으로 보여 줍니다.
 */
export default function TempleDetailTemplate({
  hero,
  story,
  programs,
  reviews,
  boards,
  visit,
}: TempleDetailTemplateProps) {
  const hasStory = story.introduction.length > 0 || story.scenes.length > 0;
  const hasReviews = reviews.items.length > 0 || reviews.loadFailed;

  const navItems: TempleSectionNavItem[] = [
    ...(hasStory ? [{ id: "story", label: "이야기" }] : []),
    ...(programs.length > 0
      ? [{ id: "programs", label: `체험 ${programs.length}`, emphasis: true }]
      : []),
    ...(hasReviews ? [{ id: "reviews", label: "후기" }] : []),
    ...(boards.length > 0 ? [{ id: "notices", label: "소식" }] : []),
    { id: "visit", label: "오시는 길" },
  ];

  return (
    <div className="bg-[#f3f6f1] break-keep wrap-break-word text-ink selection:bg-action selection:text-primary">
      <TempleDetailHero {...hero} />

      {hasStory ? <TempleStory {...story} /> : <div className="h-16 md:h-24" aria-hidden="true" />}

      {programs.length > 0 ? (
        <section
          id="programs"
          aria-labelledby="programs-title"
          className="scroll-mt-16 bg-[#eaefe4] px-4 py-20 md:px-8 md:py-28"
        >
          <h2 id="programs-title" className={`text-center ${SECTION_TITLE}`}>
            머물며 해 보기
          </h2>
          <p className={`mt-3 text-center text-balance ${SECTION_DESCRIPTION}`}>
            하루만 들러도, 며칠 머물러도 괜찮아요. 마음이 가는 것부터 천천히 살펴보세요.
          </p>

          <TempleProgramStrip programs={programs} />

          <div className="mt-12 flex justify-center">
            <Link
              href={`/programs?keyword=${encodeURIComponent(hero.name)}`}
              className={`inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white hover:bg-primary/90 ${PRESSABLE}`}
            >
              {hero.name} 프로그램 모두 보기
              <ArrowIcon direction="right" />
            </Link>
          </div>
        </section>
      ) : null}

      {hasReviews ? (
        <section
          id="reviews"
          aria-labelledby="reviews-title"
          className="scroll-mt-16 px-4 py-20 md:px-8 md:py-28"
        >
          <div className="mx-auto max-w-3xl">
            <h2 id="reviews-title" className={`text-center ${SECTION_TITLE}`}>
              다녀온 분들의 이야기
            </h2>

            {reviews.featured ? (
              <figure className="mt-10 flex flex-col items-center text-center">
                <DiamondMark />
                <blockquote className="mt-6 font-section-description text-lg leading-8 text-pretty text-ink md:text-xl md:leading-9">
                  “{reviews.featured.quote}”
                </blockquote>
                <figcaption className="mt-5 text-sm text-muted">{reviews.featured.meta}</figcaption>
              </figure>
            ) : null}
          </div>

          <div className="mx-auto mt-16 max-w-6xl">
            {reviews.loadFailed ? (
              <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-muted">
                후기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
              </p>
            ) : (
              <>
                <p className="mb-3 text-sm text-muted">후기 {reviews.items.length}개</p>
                <TempleBoard
                  items={reviews.items}
                  pageParam="reviewPage"
                  initialPage={reviews.initialPage}
                  initialContents={reviews.initialContents}
                  loadContent={getTempleReviewContentAction}
                  label="후기"
                  showThumb
                  panelClassName="bg-white"
                />
              </>
            )}
          </div>
        </section>
      ) : null}

      {boards.length > 0 ? (
        <section
          id="notices"
          aria-labelledby="notices-title"
          className="scroll-mt-16 bg-[#eaefe4] px-4 py-20 md:px-8 md:py-28"
        >
          <h2 id="notices-title" className={`text-center ${SECTION_TITLE}`}>
            사찰 소식
          </h2>
          <p className={`mt-3 text-center text-balance ${SECTION_DESCRIPTION}`}>
            {hero.name}에서 전하는 안내와 소식이에요.
          </p>

          <div className="mx-auto mt-16 flex max-w-6xl flex-col gap-16">
            {boards.map((board) => (
              <div key={board.boardCode}>
                <p className="mb-3 text-sm text-muted">
                  {/* 탭이 하나면 구역 제목으로 충분해서 탭 이름 없이 개수만 */}
                  {boards.length > 1 ? (
                    <span className="mr-2 font-semibold text-ink">{board.name}</span>
                  ) : null}
                  글 {board.items.length}개
                </p>
                <TempleBoard
                  items={board.items}
                  pageParam={`${board.boardCode.toLowerCase()}Page`}
                  initialPage={1}
                  initialContents={board.initialContents}
                  loadContent={getTempleBoardContentAction}
                  label={board.name}
                  panelClassName="bg-white"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <TempleVisit {...visit} />

      <TempleSectionNav items={navItems} />
    </div>
  );
}
