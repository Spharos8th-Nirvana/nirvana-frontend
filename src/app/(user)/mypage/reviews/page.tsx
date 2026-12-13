import type { Metadata } from "next";
import Link from "next/link";
import { getMyBookings } from "@/features/booking/api/my-booking-api";
import type { MyBookingSummary } from "@/features/booking/types/booking-view";
import { getMyReviews, getWrittenBookingUuids } from "@/features/review/api/review-api";
import ReviewManageTemplate from "@/features/review/components/templates/ReviewManageTemplate";
import type { MyReview, MyReviewSummary, ReviewEligibility } from "@/features/review/types/review";
import { buildMyReviewDetailHref } from "@/features/review/utils/review-links";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "후기 관리",
};

/** 서버 터미널에만 남깁니다. (예약 번호·서버 주소는 남기지 않음) */
function logLoadError(target: string, error: unknown) {
  console.error(
    `[review] 불러오지 못했습니다: ${target}`,
    error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
  );
}

/** 체험을 마친 예약 중 아직 후기를 쓰지 않은 예약. 작성 가능 목록 API가 따로 없어서 여기서 만듭니다. */
async function getWritableEligibilities(
  bookings: MyBookingSummary[],
): Promise<ReviewEligibility[]> {
  const completed = bookings.filter((booking) => booking.status === "COMPLETED");
  if (completed.length === 0) {
    return [];
  }

  const written = await getWrittenBookingUuids(completed.map((booking) => booking.bookingUuid));
  return completed
    .filter((booking) => !written.has(booking.bookingUuid))
    .map(({ bookingUuid, templeName, programTitle }) => ({
      bookingUuid,
      templeName,
      programTitle,
    }));
}

/** 내가 쓴 후기에 예약의 사찰·프로그램 이름을 붙입니다. (후기 API는 이름 대신 UUID만 줌) */
function toMyReviews(reviews: MyReviewSummary[], bookings: MyBookingSummary[]): MyReview[] {
  const bookingByUuid = new Map(bookings.map((booking) => [booking.bookingUuid, booking]));

  return reviews.map((review) => {
    const booking = bookingByUuid.get(review.bookingUuid);
    return {
      postUuid: review.postUuid,
      title: review.title,
      templeName: booking?.templeName ?? "사찰",
      programTitle: booking?.programTitle ?? "체험 프로그램",
      createdAt: review.createdAt,
      hidden: review.hidden,
      href: buildMyReviewDetailHref(review),
    };
  });
}

/** 마이페이지 후기 관리: 작성할 수 있는 후기 + 내가 쓴 후기 (로그인 필요) */
export default async function ReviewManagePage() {
  if (!(await getAccessToken())) {
    return (
      <section>
        <h2 className="font-section-title text-2xl font-normal text-primary">후기 관리</h2>
        <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-muted">후기 관리는 로그인한 뒤 볼 수 있어요.</p>
          <Link href="/login" className={`${primaryButtonClassName} mt-6`}>
            로그인
          </Link>
        </div>
      </section>
    );
  }

  const [bookingsResult, reviewsResult] = await Promise.allSettled([
    getMyBookings(),
    getMyReviews(),
  ]);

  // 예약 목록을 못 불러오면 작성할 수 있는 후기를 만들 수 없고, 내가 쓴 후기는 이름 없이 보여 줍니다.
  const bookings = bookingsResult.status === "fulfilled" ? bookingsResult.value : [];
  if (bookingsResult.status === "rejected") {
    logLoadError("내 예약 목록", bookingsResult.reason);
  }

  let eligibilities: ReviewEligibility[] = [];
  let eligibilitiesLoadFailed = bookingsResult.status === "rejected";
  if (!eligibilitiesLoadFailed) {
    try {
      eligibilities = await getWritableEligibilities(bookings);
    } catch (error) {
      logLoadError("후기 작성 여부", error);
      eligibilitiesLoadFailed = true;
    }
  }

  let reviews: MyReview[] = [];
  if (reviewsResult.status === "fulfilled") {
    reviews = toMyReviews(reviewsResult.value, bookings);
  } else {
    logLoadError("내가 쓴 후기", reviewsResult.reason);
  }

  return (
    <ReviewManageTemplate
      eligibilities={eligibilities}
      eligibilitiesLoadFailed={eligibilitiesLoadFailed}
      reviews={reviews}
      reviewsLoadFailed={reviewsResult.status === "rejected"}
    />
  );
}
