import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
// 예약 전체 흐름을 담당하는 Template
import BookingFlowTemplate from "@/features/booking/components/templates/BookingFlowTemplate";
import { getBookingRefundRules } from "@/features/booking/api/booking-api";
import { getBookingTerms } from "@/features/booking/api/booking-terms-api";
import type { MemberPrefill } from "@/features/booking/types/booking";
import { getMyProfile } from "@/features/member/api/profile-api";
import type { MyProfile } from "@/features/member/types/profile";
import { getProgramDetail } from "@/features/program/api/program-api";
import {
  buildBookingHref,
  buildReservationEditHref,
  calculateTotalPrice,
  formatScheduleRange,
  formatScheduleTime,
  formatStay,
  getRemainingSeats,
  isScheduleAvailable,
  parseCountParam,
} from "@/features/program/utils/booking";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import PageHero from "@/shared/components/layout/PageHero";
import { primaryButtonClassName } from "@/shared/components/ui/Button";
import { countryOptions } from "@/shared/data/countries";
import { buildLoginHref } from "@/shared/utils/login-href";

export const metadata: Metadata = {
  title: "예약 정보 입력",
};

/** 화면에 꼭 필요하지 않은 정보를 못 불러왔을 때 서버 터미널에만 남깁니다. (개인정보·서버 주소는 남기지 않음) */
function logOptionalLoadError(label: string, error: unknown) {
  console.error(
    `[booking] ${label}을(를) 불러오지 못했습니다.`,
    error instanceof ApiError ? { status: error.status, code: error.code } : {},
  );
}

/** 내 정보 → 예약자 칸. 국적은 선택 목록에 있는 코드만 채웁니다. */
function toMemberPrefill(profile: MyProfile): MemberPrefill {
  const countryCode = profile.countryCode ?? "";
  return {
    name: profile.name ?? "",
    phone: profile.phone ?? "",
    email: profile.email ?? "",
    gender: profile.gender ?? "",
    countryCode: countryOptions.some((country) => country.code === countryCode) ? countryCode : "",
  };
}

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
  // 로그인을 마치면 고른 회차·인원 그대로 이 화면으로 돌아옵니다.
  if (!(await getAccessToken())) {
    const loginHref = buildLoginHref(
      buildBookingHref({ programId: program.id, scheduleId: schedule.id, adultCount, youthCount }),
    );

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
            예약은 로그인한 뒤에 할 수 있어요. 로그인하면 고른 날짜와 인원 그대로 이 화면으로
            돌아와요.
          </p>
          <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
            <Link
              href={programPath}
              className="inline-flex items-center justify-center rounded-full border border-border bg-white px-6 py-4 font-bold text-ink transition-colors hover:border-primary hover:bg-subtle"
            >
              프로그램으로 돌아가기
            </Link>
            <Link href={loginHref} className={primaryButtonClassName}>
              로그인
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // 동의할 약관(프로그램 약관이 있으면 그것, 없으면 공통 약관), 취소·환불 규정, 회원 정보로 채울 값
  // 환불 규정·회원 정보는 못 불러와도 예약은 할 수 있어서, 실패하면 안내 문구·직접 입력으로 대신합니다.
  const [terms, refundRules, memberPrefill] = await Promise.all([
    getBookingTerms(program.id),
    getBookingRefundRules({
      programUuid: program.id,
      scheduleUuid: schedule.id,
      adultCount,
      youthCount,
    }).catch((error: unknown) => {
      logOptionalLoadError("취소·환불 규정", error);
      return [];
    }),
    getMyProfile()
      .then(toMemberPrefill)
      .catch((error: unknown) => {
        logOptionalLoadError("회원 정보", error);
        return null;
      }),
  ]);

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
            memberPrefill={memberPrefill}
            genderRequired={["TEMPLE_STAY", "OVERNIGHT", "DAY"].includes(program.categoryCode)}
          />
        </div>
      </div>
    </main>
  );
}
