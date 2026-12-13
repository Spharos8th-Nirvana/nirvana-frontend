import Link from "next/link";
import DeleteReviewButton from "@/features/review/components/molecules/DeleteReviewButton";
import type { MyReview } from "@/features/review/types/review";
import { buttonClassName } from "@/shared/components/ui/Button";
import { formatDate } from "@/shared/utils/format-date";

type MyReviewListProps = {
  reviews: MyReview[];
  /** 목록을 불러오지 못함 */
  loadFailed: boolean;
};

/** 수정·삭제 버튼 */
const editButtonClassName = buttonClassName({ variant: "outline", size: "sm" });
const deleteButtonClassName = buttonClassName({ variant: "outline-danger", size: "sm" });

/**
 * 내가 쓴 후기 목록. 제목을 누르면 후기 상세로 갑니다.
 * 관리자가 숨긴 후기도 작성자 본인은 상세를 보고 수정·삭제할 수 있습니다. (백엔드 규칙)
 */
export default function MyReviewList({ reviews, loadFailed }: MyReviewListProps) {
  return (
    <section aria-labelledby="my-reviews-title">
      <h3
        id="my-reviews-title"
        className="font-section-description text-base font-semibold text-ink"
      >
        내가 쓴 후기{" "}
        {!loadFailed && <span className="font-medium text-muted">{reviews.length}</span>}
      </h3>

      {loadFailed ? (
        <p className="mt-3 rounded-2xl border border-border bg-surface py-10 text-center text-sm text-muted">
          내가 쓴 후기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      ) : reviews.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-border bg-surface py-10 text-center text-sm text-muted">
          아직 쓴 후기가 없어요.
        </p>
      ) : (
        <ul className="mt-3 overflow-hidden rounded-2xl border border-border bg-surface">
          {reviews.map((review) => (
            <li
              key={review.postUuid}
              className="flex flex-col gap-4 border-b border-border p-5 last:border-b-0 sm:flex-row sm:gap-6"
            >
              {/* 왼쪽: 글. 넓은 화면에서는 오른쪽 칸(날짜·버튼) 앞에서 멈춰 버튼 쪽으로 넘어가지 않습니다. */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <p className="min-w-0 text-label-13 text-muted">
                    {review.templeName} · {review.programTitle}
                  </p>
                  {/* 휴대폰: 작성일을 사찰·체험 줄 오른쪽에 */}
                  <time
                    dateTime={review.createdAt}
                    className="shrink-0 text-xs text-muted sm:hidden"
                  >
                    {formatDate(review.createdAt)}
                  </time>
                </div>
                <p className="mt-2.5 line-clamp-2 leading-snug font-bold break-keep text-ink">
                  <Link href={review.href} className="hover:text-primary hover:underline">
                    {review.title}
                  </Link>
                </p>
                {review.hidden && (
                  <p className="mt-2 text-xs text-error">
                    관리자가 숨긴 후기예요. 다른 사람에게는 보이지 않아요.
                  </p>
                )}
              </div>

              {/* 오른쪽 칸: 위에 작성일(넓은 화면), 아래에 수정·삭제 */}
              <div className="flex shrink-0 justify-end sm:flex-col sm:items-end sm:justify-between sm:gap-4">
                <time dateTime={review.createdAt} className="hidden text-xs text-muted sm:block">
                  {formatDate(review.createdAt)}
                </time>
                <div className="flex gap-2">
                  <Link
                    href={`/mypage/reviews/${encodeURIComponent(review.postUuid)}/edit`}
                    aria-label={`${review.title} 후기 수정`}
                    className={editButtonClassName}
                  >
                    수정
                  </Link>
                  <DeleteReviewButton
                    postUuid={review.postUuid}
                    title={review.title}
                    className={deleteButtonClassName}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
