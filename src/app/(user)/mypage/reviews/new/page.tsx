import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { getMyBookingDetail } from "@/features/booking/api/my-booking-api";
import { getWrittenBookingUuids } from "@/features/review/api/review-api";
import ReviewWriteTemplate from "@/features/review/components/templates/ReviewWriteTemplate";
import type { ReviewEligibility } from "@/features/review/types/review";
import { parseReviewWriteFrom } from "@/features/review/utils/review-navigation";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";

export const metadata: Metadata = {
  title: "후기 작성",
};

type ReviewWritePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type EligibilityCheck =
  { kind: "ok"; eligibility: ReviewEligibility } | { kind: "not-eligible" | "login" | "error" };

/**
 * 후기를 쓸 수 있는 예약인지 확인합니다: 내 예약 + 체험 완료(COMPLETED) + 아직 후기를 쓰지 않음.
 * 화면 안내용이고, 등록할 때 백엔드가 작성 자격으로 다시 확인합니다.
 */
async function checkEligibility(bookingUuid: string): Promise<EligibilityCheck> {
  if (!z.guid().safeParse(bookingUuid).success) {
    return { kind: "not-eligible" };
  }
  if (!(await getAccessToken())) {
    return { kind: "login" };
  }

  try {
    const booking = await getMyBookingDetail(bookingUuid);
    if (booking.status !== "COMPLETED") {
      return { kind: "not-eligible" };
    }
    const written = await getWrittenBookingUuids([bookingUuid]);
    if (written.has(bookingUuid)) {
      return { kind: "not-eligible" };
    }
    return {
      kind: "ok",
      eligibility: {
        bookingUuid,
        templeName: booking.templeName,
        programTitle: booking.programTitle,
      },
    };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (예약 번호·서버 주소는 남기지 않음)
    console.error(
      "[review] 후기 작성 자격을 확인하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    if (error instanceof ApiError && error.status === 404) return { kind: "not-eligible" };
    if (error instanceof ApiError && error.status === 401) return { kind: "login" };
    return { kind: "error" };
  }
}

const NOTICES = {
  "not-eligible": {
    title: "후기를 쓸 수 없는 예약이에요",
    description: "체험을 마친 예약에 한 번만 쓸 수 있어요. 이미 후기를 썼는지 확인해 주세요.",
    link: { href: "/mypage/reviews", label: "후기 관리로" },
  },
  login: {
    title: "로그인이 필요해요",
    description: "후기는 로그인한 뒤 쓸 수 있어요.",
    link: { href: "/login", label: "로그인" },
  },
  error: {
    title: "예약을 확인하지 못했어요",
    description: "잠시 후 다시 시도해 주세요.",
    link: { href: "/mypage/reviews", label: "후기 관리로" },
  },
} as const;

/**
 * 후기 작성 화면. 주소의 booking(예약 UUID)으로 작성할 수 있는지 확인합니다.
 * from(bookings | reviews)은 뒤로 가기·취소가 돌아갈 곳입니다.
 */
export default async function ReviewWritePage({ searchParams }: ReviewWritePageProps) {
  const { booking, from } = await searchParams;
  const result = await checkEligibility(typeof booking === "string" ? booking : "");

  if (result.kind !== "ok") {
    const notice = NOTICES[result.kind];
    return (
      <section className="rounded-default border border-border bg-surface px-6 py-16 text-center">
        <h2 className="text-lg font-bold text-ink">{notice.title}</h2>
        <p className="mt-2 text-sm text-muted">{notice.description}</p>
        <Link
          href={notice.link.href}
          className="mt-6 inline-block text-sm font-semibold text-primary underline hover:opacity-70"
        >
          {notice.link.label}
        </Link>
      </section>
    );
  }

  return <ReviewWriteTemplate eligibility={result.eligibility} from={parseReviewWriteFrom(from)} />;
}
