import Link from "next/link";
import type { ReviewEligibility } from "@/features/review/types/review";
import { buttonClassName } from "@/shared/components/ui/Button";

type WritableReviewListProps = {
  eligibilities: ReviewEligibility[];
  /** 목록을 불러오지 못함 */
  loadFailed: boolean;
};

/** 작성할 수 있는 후기: 체험을 마쳤고 아직 후기를 쓰지 않은 예약 */
export default function WritableReviewList({ eligibilities, loadFailed }: WritableReviewListProps) {
  return (
    <section aria-labelledby="writable-reviews-title">
      <h3
        id="writable-reviews-title"
        className="font-section-description text-base font-semibold text-ink"
      >
        작성할 수 있는 후기{" "}
        {!loadFailed && <span className="font-medium text-muted">{eligibilities.length}</span>}
      </h3>

      {loadFailed ? (
        <p className="mt-3 rounded-2xl border border-border bg-surface py-10 text-center text-sm text-muted">
          작성할 수 있는 후기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      ) : eligibilities.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-border bg-surface py-10 text-center text-sm text-muted">
          지금 작성할 수 있는 후기가 없어요.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {eligibilities.map((item) => (
            <li
              key={item.bookingUuid}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-label-13 text-muted">{item.templeName}</p>
                <p className="mt-1 font-bold text-ink">{item.programTitle}</p>
              </div>
              <Link
                href={`/mypage/reviews/new?booking=${encodeURIComponent(item.bookingUuid)}&from=reviews`}
                className={buttonClassName({
                  variant: "primary",
                  size: "md",
                  className: "shrink-0",
                })}
              >
                후기 작성
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
