import type { Metadata } from "next";
import Link from "next/link";
import { getMyBookings } from "@/features/booking/api/my-booking-api";
import MyBookingsTemplate from "@/features/booking/components/templates/MyBookingsTemplate";
import { getWrittenBookingUuids } from "@/features/review/api/review-api";
import type { MyBookingSummary } from "@/features/booking/types/booking-view";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "예약 내역",
};

type MyPageBookingsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** 예약 내역 대신 보여 줄 안내 (로그인 필요, 불러오기 실패) */
function BookingsNotice({ message, showLogin }: { message: string; showLogin: boolean }) {
  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">예약 내역</h2>
      <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-muted">{message}</p>
        {showLogin && (
          <Link href="/login" className={`${primaryButtonClassName} mt-6`}>
            로그인
          </Link>
        )}
      </div>
    </section>
  );
}

/**
 * 마이페이지 기본 화면: 예약 내역 (서버에서 내 예약 목록을 불러옴, 로그인 필요)
 * 주소에 ?booking=예약번호가 있으면 그 예약의 상세 패널을 연 채로 보여 줍니다. (후기 작성에서 돌아올 때)
 */
export default async function MyPageBookingsPage({ searchParams }: MyPageBookingsPageProps) {
  const { booking } = await searchParams;

  if (!(await getAccessToken())) {
    return <BookingsNotice message="예약 내역은 로그인한 뒤 볼 수 있어요." showLogin />;
  }

  let bookings: MyBookingSummary[];
  try {
    bookings = await getMyBookings();
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
    console.error(
      "[booking] 내 예약 목록을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );

    if (error instanceof ApiError && error.status === 401) {
      return <BookingsNotice message="로그인이 끝났어요. 다시 로그인해 주세요." showLogin />;
    }
    return (
      <BookingsNotice
        message="예약 내역을 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
        showLogin={false}
      />
    );
  }

  // 체험 완료 예약 중 이미 후기를 쓴(삭제한 후기 포함) 예약. 못 불러오면 null이고 "후기 작성" 버튼을 그대로 둡니다.
  // (실제로 쓸 수 있는지는 후기 작성 화면과 백엔드가 다시 확인합니다.)
  const completedUuids = bookings
    .filter((item) => item.status === "COMPLETED")
    .map((item) => item.bookingUuid);
  const reviewedBookingUuids =
    completedUuids.length === 0
      ? []
      : await getWrittenBookingUuids(completedUuids)
          .then((written) => [...written])
          .catch((error: unknown) => {
            console.error(
              "[review] 후기 작성 여부를 불러오지 못했습니다.",
              error instanceof ApiError
                ? { status: error.status, code: error.code }
                : String(error),
            );
            return null;
          });

  return (
    <MyBookingsTemplate
      bookings={bookings}
      reviewedBookingUuids={reviewedBookingUuids}
      initialBookingUuid={typeof booking === "string" ? booking : undefined}
    />
  );
}
