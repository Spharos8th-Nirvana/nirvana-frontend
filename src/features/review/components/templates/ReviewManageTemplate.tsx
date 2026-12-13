import MyReviewList from "@/features/review/components/organisms/MyReviewList";
import WritableReviewList from "@/features/review/components/organisms/WritableReviewList";
import type { MyReview, ReviewEligibility } from "@/features/review/types/review";

type ReviewManageTemplateProps = {
  eligibilities: ReviewEligibility[];
  eligibilitiesLoadFailed: boolean;
  reviews: MyReview[];
  reviewsLoadFailed: boolean;
};

/** 후기 관리: 작성할 수 있는 후기 + 내가 쓴 후기 */
export default function ReviewManageTemplate({
  eligibilities,
  eligibilitiesLoadFailed,
  reviews,
  reviewsLoadFailed,
}: ReviewManageTemplateProps) {
  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">후기 관리</h2>
      <div className="mt-6 space-y-10">
        <WritableReviewList eligibilities={eligibilities} loadFailed={eligibilitiesLoadFailed} />
        <MyReviewList reviews={reviews} loadFailed={reviewsLoadFailed} />
      </div>
      <p className="mt-6 text-xs text-muted/70">
        후기는 예약 한 건에 하나만 쓸 수 있고, 삭제하면 다시 쓸 수 없어요.
      </p>
    </section>
  );
}
