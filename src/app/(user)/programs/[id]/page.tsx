import { notFound } from "next/navigation";
import { getBookingRefundRules } from "@/features/booking/api/booking-api";
import { getFavoritedUuids } from "@/features/favorite/api/favorite-api";
import { getProgramDetail, getPrograms } from "@/features/program/api/program-api";
import { toProgram } from "@/features/program/utils/program-mapper";
import {
  formatStay,
  getRemainingSeats,
  isScheduleAvailable,
  parseCountParam,
  RESERVATION_PANEL_ID,
} from "@/features/program/utils/booking";
import {
  formatDayLabel,
  formatDuration,
  formatTimetableTime,
  getTotalDuration,
  sortTimetable,
} from "@/features/program/utils/timetable";
import PageHero from "@/shared/components/layout/PageHero";
import FavoriteButton from "@/shared/components/ui/FavoriteButton";
import { formatWon } from "@/shared/utils/format";
import { ApiError } from "@/lib/api/server-api-client";

import BackToListLink from "@/features/program/components/molecules/BackToListLink";
import DetailSection, {
  SectionDivider,
} from "@/features/program/components/molecules/DetailSection";
import ProgramSectionNav from "@/features/program/components/molecules/ProgramSectionNav";
import ProgramGuide from "@/features/program/components/organisms/ProgramGuide";
import ProgramOverview from "@/features/program/components/organisms/ProgramOverview";
import RelatedPrograms from "@/features/program/components/organisms/RelatedPrograms";
import ReservationPanel from "@/features/program/components/organisms/ReservationPanel";
import ProgramReviews from "@/features/program/components/organisms/ProgramReviews";
import {
  getInitialReviewIndex,
  VISIBLE_REVIEW_COUNT,
} from "@/features/program/utils/program-reviews";
import { getReviewPreviewAction } from "@/actions/review-preview";
import { getReviewListState } from "@/features/review/api/review-list-api";
import { buildReviewDetailHref } from "@/features/review/utils/review-links";

type ProgramDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
  /** 2단계에서 "변경"으로 돌아왔을 때의 회차·인원 */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * 정보 상자: 연초록 제목 줄 → 흰 바탕 값 (선 없이 색 차이로 구분)
 * 프로그램 소개 요약, 참가비용에서 함께 씁니다.
 */
function OutlineBox({ label, value }: { label: string; value: string }) {
  return (
    // 프로그램 일정 표와 같은 가로선만: 위아래 진한 선 + 머리글 아래 연한 선
    <div className="border-y border-ink/40 bg-white">
      <dt className="border-b border-border bg-subtle px-5 py-3 text-sm font-bold text-ink">
        {label}
      </dt>
      <dd className="px-5 py-5 text-lg font-bold text-ink">{value}</dd>
    </div>
  );
}

export default async function ProgramDetailPage({ params, searchParams }: ProgramDetailPageProps) {
  const { id } = await params;
  const query = await searchParams;

  // 후기 목록은 프로그램 번호만 있으면 되므로 상세 조회와 동시에 시작합니다.
  // (화면을 만드는 서버가 백엔드와 멀리 있으면 조회를 하나씩 기다릴 때마다 시간이 쌓입니다.)
  const reviewListPromise = getReviewListState({ programUuid: id });
  const detail = await getProgramDetail(id);

  if (!detail) {
    notFound();
  }

  const { program, schedules } = detail;
  // 찜 상태 (로그인하지 않았거나 못 불러오면 빈 하트). 다른 조회와 함께 진행되도록 먼저 시작합니다.
  const favoritedPromise = getFavoritedUuids("PROGRAM", [program.id]);

  // 2단계에서 돌아왔다면 이전 선택을 이어서 보여줍니다. 맞지 않는 값은 무시합니다.
  const initialSchedule = schedules.find(
    (schedule) => schedule.id === query.schedule && isScheduleAvailable(schedule),
  );
  const initialAdultCount = parseCountParam(query.adults);
  const initialYouthCount = program.youthAllowed ? (parseCountParam(query.youth) ?? 0) : 0;
  const hasInitialSelection =
    initialSchedule !== undefined &&
    initialAdultCount !== null &&
    initialAdultCount + initialYouthCount >= 1 &&
    initialAdultCount + initialYouthCount <= getRemainingSeats(initialSchedule);

  // 사찰 취소·환불 규정: 규정은 사찰마다 하나라서, 예약 가능한 첫 회차·성인 1명으로 예약 정보 확인 API에 물어봅니다.
  // (사찰 규정 조회 API는 운영자 전용, 예약 정보 확인은 공개이고 좌석을 잡지 않음)
  // 예약 가능한 회차가 없거나 못 불러오면 빈 목록이고, 화면에는 "준비 중" 안내가 나옵니다.
  const firstBookableSchedule = schedules.find(isScheduleAvailable);
  const refundRulesPromise = firstBookableSchedule
    ? getBookingRefundRules({
        programUuid: program.id,
        scheduleUuid: firstBookableSchedule.id,
        adultCount: 1,
        youthCount: 0,
      }).catch((error: unknown) => {
        // 서버 터미널에만 남깁니다. 백엔드 오류는 status·code, 그 밖의 오류(연결 끊김 등)는 오류 이름만 남깁니다.
        // (메시지에는 서버 주소가 담길 수 있어 남기지 않음)
        console.error(
          "[program] 취소·환불 규정을 불러오지 못했습니다.",
          error instanceof ApiError
            ? { status: error.status, code: error.code }
            : { name: error instanceof Error ? error.name : typeof error },
        );
        return [];
      })
    : Promise.resolve([]);

  // 하단 "이런 쉼도 만나보세요."용 같은 사찰 프로그램 목록과 후기 목록을 함께 기다립니다.
  const [templePrograms, reviewList] = await Promise.all([
    getPrograms(program.templeId),
    reviewListPromise,
  ]);
  // 같은 사찰 프로그램 목록에서 이전·다음 프로그램 (처음·끝은 순환)
  const programs = templePrograms.map((item) => toProgram(item, { name: program.temple }));
  const currentIndex = programs.findIndex((item) => item.id === program.id);
  const previousProgram = programs[(currentIndex - 1 + programs.length) % programs.length];
  const nextProgram = programs[(currentIndex + 1) % programs.length];
  const relatedPrograms = [previousProgram, nextProgram].filter(
    // 프로그램이 1~2개뿐이면 자기 자신이나 같은 프로그램이 두 번 나오지 않게 합니다.
    (item, index, list) =>
      item.id !== program.id && list.findIndex((other) => other.id === item.id) === index,
  );

  // 후기: 최신 공개 순서로 앞의 일부만 받아 옵니다. (개수는 전체 후기 수)
  const reviewCount = reviewList.totalCount;
  const reviews = reviewList.reviews.map((review) => ({
    id: review.postUuid,
    title: review.title,
    authorName: review.authorName,
    publishedAt: review.publishedAt,
    // 후기 상세의 "목록으로"가 이 프로그램으로 돌아오도록 출발지를 붙입니다.
    href: buildReviewDetailHref(review, program.id),
  }));
  // 처음 보이는 카드 2개의 본문 미리보기만 미리 불러옵니다. (나머지는 화살표로 넘길 때 불러옴)
  const initialReviewId = typeof query.review === "string" ? query.review : undefined;
  const reviewIds = reviews.map((review) => review.id);
  const firstReviewIndex = getInitialReviewIndex(reviewIds, initialReviewId);
  const previewIds = reviewIds.slice(firstReviewIndex, firstReviewIndex + VISIBLE_REVIEW_COUNT);
  const previewResults = await Promise.all(
    previewIds.map((postUuid) => getReviewPreviewAction(postUuid)),
  );
  const initialPreviews = Object.fromEntries(
    previewIds.map((postUuid, index) => [postUuid, previewResults[index]]),
  );

  // 하루 일정표 (날짜·순서대로)
  const timetable = sortTimetable(program.timetable);
  const totalDuration = getTotalDuration(timetable);
  // 회차 시작 시각 (하루 여러 회차 프로그램 안내용)
  const sessionStartTimes = [...new Set(schedules.map((schedule) => schedule.startTime))].sort();

  const isFavorited = (await favoritedPromise).includes(program.id);
  const refundRules = await refundRulesPromise;

  const stay = formatStay(program.nights);
  const programTitle = `${program.temple} ${program.name}`;
  const highlights = [
    { label: "머무는 기간", value: stay },
    { label: "프로그램 분류", value: program.category },
    { label: "참여 대상", value: program.youthAllowed ? "성인 · 청소년" : "성인" },
  ];

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title={program.name}
        description={`${program.temple}에서 특별한 시간을 경험해 보세요.`}
        image={program.image}
      />

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        {/* 보던 목록으로 돌아가기 + 찜하기 (사찰 상세와 같은 자리) */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <BackToListLink />
          <FavoriteButton
            variant="labeled"
            target={{ targetType: "PROGRAM", targetUuid: program.id, name: program.name }}
            initialFavorited={isFavorited}
          />
        </div>

        {/* 프로그램 기본 정보 */}
        <div className="border-b border-border pb-12">
          <ProgramOverview program={program} />
        </div>

        {/* 페이지 내 이동 메뉴 */}
        <ProgramSectionNav
          items={[
            { id: "introduction", label: "소개" },
            { id: "schedule", label: "일정" },
            { id: "fee", label: "비용" },
            { id: "reservation-info", label: "이용 규칙" },
            { id: "reviews", label: `리뷰 (${reviewCount})` },
          ]}
        />

        {/* 왼쪽 상세 정보 + 오른쪽 예약 영역 */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_400px]">
          {/* 왼쪽 상세 정보: 작은 머리글 → 큰 제목 → 설명 (와이어프레임) */}
          <div className="min-w-0 space-y-16">
            <DetailSection
              id="introduction"
              eyebrow="소개"
              title="프로그램 소개"
              description={`${programTitle} 프로그램을 소개합니다.`}
            >
              <p className="leading-8 text-ink">{program.description}</p>

              <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {highlights.map((item) => (
                  <OutlineBox key={item.label} label={item.label} value={item.value} />
                ))}
              </dl>
            </DetailSection>

            <SectionDivider />

            <DetailSection
              id="schedule"
              eyebrow="일정"
              title="프로그램 일정"
              description="프로그램 진행 순서와 상세 시간을 확인해 주세요."
            >
              {/* 하루 일정표 (운영자 입력). 같은 날의 두 번째 줄부터는 날짜를 비워 묶음으로 보이게 합니다.
                  모바일은 표가 잘리지 않도록 한 줄마다 시간 → 함께하는 일 순서로 위아래로 쌓습니다. */}
              <div className="sm:overflow-x-auto">
                <table className="block w-full border-collapse text-left text-sm sm:table sm:min-w-[480px]">
                  <thead className="hidden bg-subtle sm:table-header-group">
                    <tr className="border-y border-ink/40">
                      <th className="w-[20%] px-4 py-3.5 font-bold text-ink">일정</th>
                      {/* 시각으로 적힌 일정은 "시간", 걸리는 시간으로 적힌 일정(하루 여러 회차)은 "소요 시간" */}
                      <th className="w-[35%] px-4 py-3.5 font-bold text-ink">
                        {totalDuration !== null ? "소요 시간" : "시간"}
                      </th>
                      <th className="px-4 py-3.5 font-bold text-ink">함께하는 일</th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-border border-y border-ink/40 bg-white sm:table-row-group sm:border-t-0">
                    {timetable.length > 0 ? (
                      timetable.map((item, index) => {
                        const isFirstOfDay = timetable[index - 1]?.dayNo !== item.dayNo;
                        return (
                          <tr
                            key={`${item.dayNo}-${item.sortOrder}`}
                            className="block px-4 py-3.5 sm:table-row sm:p-0"
                          >
                            <td
                              className={`${isFirstOfDay ? "block pb-1.5" : "hidden"} font-bold text-ink sm:table-cell sm:px-4 sm:py-4`}
                            >
                              {isFirstOfDay ? formatDayLabel(item.dayNo, program.nights) : ""}
                            </td>
                            <td className="block text-xs text-ink/70 tabular-nums sm:table-cell sm:px-4 sm:py-4 sm:text-sm sm:text-ink/80">
                              {formatTimetableTime(item)}
                            </td>
                            <td className="mt-0.5 block break-keep text-ink sm:mt-0 sm:table-cell sm:px-4 sm:py-4">
                              {item.activity}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr className="block sm:table-row">
                        <td
                          colSpan={3}
                          className="block px-4 py-10 text-center text-muted sm:table-cell"
                        >
                          일정 정보가 아직 등록되지 않았어요.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 걸리는 시간으로 적힌 일정(하루 여러 회차)이면 총 시간과 회차 시작 시각을 알려 줍니다. */}
              {totalDuration !== null && (
                <p className="mt-4 text-sm text-ink">
                  총 소요 시간 {formatDuration(totalDuration)}
                  {sessionStartTimes.length > 0 && (
                    <>
                      {" "}
                      · 하루 {sessionStartTimes.length}회 ({sessionStartTimes.join(" · ")} 시작)
                    </>
                  )}
                </p>
              )}

              <p className="mt-4 text-right text-xs text-muted">
                ※ 실제 운영 일정은 사찰 및 프로그램별로 다를 수 있습니다.
              </p>
            </DetailSection>

            <SectionDivider />

            <DetailSection
              id="fee"
              eyebrow="가격"
              title="참가비용"
              description={`${programTitle}의 요금 안내입니다. (${stay} 기준)`}
            >
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-xl">
                <OutlineBox label="성인" value={formatWon(program.adultPrice)} />
                {/* 청소년 참여가 허용된 프로그램만 청소년 요금을 보여줍니다. */}
                {program.youthAllowed && (
                  <OutlineBox label="청소년" value={formatWon(program.youthPrice)} />
                )}
              </dl>
            </DetailSection>

            <SectionDivider />

            <DetailSection
              id="reservation-info"
              eyebrow="청규 및 이용규칙"
              title="예약 전 확인하세요"
              description={
                <>
                  {programTitle}에 참여하기 전에 아래 규칙과 준비물을 확인하세요.
                  {program.languageSupport && (
                    <>
                      <br />
                      외국어 안내가 제공됩니다.
                    </>
                  )}
                </>
              }
            >
              <ProgramGuide
                rules={program.rules}
                preparation={program.preparation}
                languageSupport={program.languageSupport}
                refundRules={refundRules}
              />
            </DetailSection>

            <SectionDivider />

            {/* 참여자 후기 */}
            <ProgramReviews
              reviews={reviews}
              totalCount={reviewCount}
              loadFailed={reviewList.loadFailed}
              // 후기 상세 "목록으로"로 돌아왔으면 보던 후기가 보이게 엽니다.
              initialReviewId={initialReviewId}
              initialPreviews={initialPreviews}
              loadPreview={getReviewPreviewAction}
            />
          </div>

          {/* 오른쪽: 고정 예약 영역 */}
          <aside id={RESERVATION_PANEL_ID} className="relative scroll-mt-24">
            <ReservationPanel
              programId={program.id}
              adultPrice={program.adultPrice}
              youthPrice={program.youthPrice}
              youthAllowed={program.youthAllowed}
              schedules={schedules}
              {...(hasInitialSelection && {
                initialScheduleId: initialSchedule.id,
                initialAdultCount,
                initialYouthCount,
              })}
            />
          </aside>
        </div>

        {/* 이런 쉼도 만나보세요. */}
        <RelatedPrograms programs={relatedPrograms} />
      </section>
    </main>
  );
}
