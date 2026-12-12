import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
// 예약 전체 흐름을 담당하는 Template
import BookingFlowTemplate from "@/features/booking/components/templates/BookingFlowTemplate";
import { getBookingTerms } from "@/features/booking/api/booking-terms-api";
import { getProgramDetail } from "@/features/program/api/program-api";
import {
  buildReservationEditHref,
  calculateTotalPrice,
  formatScheduleRange,
  formatScheduleTime,
  formatStay,
  getRemainingSeats,
  isScheduleAvailable,
  parseCountParam,
} from "@/features/program/utils/booking";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import PageHero from "@/shared/components/layout/PageHero";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "예약 정보 입력",
};

type BookingPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookingPage({ params, searchParams }: BookingPageProps) {
  const { id } = await params;
  const query = await searchParams;

  const detail = await getProgramDetail(id);
  if (!detail) {
    notFound();
  }

  const { program, schedules } = detail;
  const programPath = `/programs/${program.id}`;
  const schedule = schedules.find((item) => item.id === query.schedule);
  const adultCount = parseCountParam(query.adults);
  const youthCount = parseCountParam(query.youth) ?? 0;

  // 1단계에서 넘어온 값 확인 (화면용 확인이며, 최종 검증은 Backend가 합니다)
  const isValidSelection =
    schedule !== undefined &&
    isScheduleAvailable(schedule) &&
    adultCount !== null &&
    (program.youthAllowed || youthCount === 0) &&
    adultCount + youthCount >= 1 &&
    adultCount + youthCount <= getRemainingSeats(schedule);

  if (!isValidSelection) {
    redirect(programPath);
  }

  // 예약 신청은 로그인한 회원만 할 수 있어서, 정보를 입력하기 전에 먼저 안내합니다.
  // (막는 일은 예약 신청 Server Action과 백엔드가 다시 합니다)
  if (!(await getAccessToken())) {
    return (
      <main className="min-h-screen bg-background">
        <section
          aria-labelledby="booking-login-title"
          className="mx-auto my-16 max-w-md rounded-3xl bg-white px-6 py-10 text-center sm:px-10"
        >
          <h1 id="booking-login-title" className="text-xl font-bold break-keep text-ink">
            로그인이 필요해요
          </h1>
          <p className="mt-2 text-sm break-keep text-muted">
            예약은 로그인한 뒤에 할 수 있어요. 로그인하고 날짜와 인원을 다시 선택해 주세요.
          </p>
          <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
            <Link
              href={programPath}
              className="inline-flex items-center justify-center rounded-full border border-border bg-white px-6 py-4 font-bold text-ink transition-colors hover:border-primary hover:bg-subtle"
            >
              프로그램으로 돌아가기
            </Link>
            <Link href="/login" className={primaryButtonClassName}>
              로그인
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // 동의할 약관 (프로그램 약관이 있으면 그것, 없으면 공통 약관)
  const terms = await getBookingTerms(program.id);

  // 취소·환불 규정: API가 아직 없어 빈 목록
  const refundRules: { deadlineDaysBefore: number; refundRate: number }[] = [];

  // 1단계로 돌아가는 주소. 고른 회차·인원을 그대로 넘겨 선택이 유지되게 합니다.
  const editHref = buildReservationEditHref({
    programId: program.id,
    scheduleId: schedule.id,
    adultCount,
    youthCount,
  });

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="고요한 하루를 예약하세요."
        description={`${program.temple} · ${program.name}`}
        image={program.image}
      />

      <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10 md:py-16">
        <div className="mt-12">
          <BookingFlowTemplate
            selection={{
              programUuid: program.id,
              scheduleUuid: schedule.id,
              programName: program.name,
              templeName: program.temple,
              category: program.category,
              image: program.image,
              scheduleLabel: formatScheduleRange(schedule),
              stayLabel: formatStay(program.nights),
              timeLabel:
                schedule.operationStartDate === schedule.operationEndDate
                  ? formatScheduleTime(schedule)
                  : `입실 ${schedule.startTime}`,
              adultCount,
              youthCount,
              adultPrice: program.adultPrice,
              youthPrice: program.youthPrice,
              totalPrice: calculateTotalPrice(program, { adultCount, youthCount }),
              editHref,
            }}
            terms={terms}
            refundRules={refundRules}
            genderRequired={["TEMPLE_STAY", "OVERNIGHT", "DAY"].includes(program.categoryCode)}
          />
        </div>
      </div>
    </main>
  );
}
