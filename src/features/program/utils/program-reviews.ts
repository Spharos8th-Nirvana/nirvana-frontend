/** 프로그램 상세 후기: 한 번에 보이는 카드 수 */
export const VISIBLE_REVIEW_COUNT = 2;

/** 카드 본문 미리보기 결과. ok여도 글이 없으면(사진만 있는 후기) text가 빈 문자열입니다. */
export type ReviewPreviewResult = { ok: true; text: string } | { ok: false };

/**
 * 처음 보이는 카드의 시작 위치. 후기 상세에서 돌아왔으면 보던 후기가 보이게 하고, 없으면 처음부터.
 * 서버(미리보기 미리 불러오기)와 화면이 같은 위치를 쓰도록 여기서 한 번만 계산합니다.
 */
export function getInitialReviewIndex(reviewIds: string[], initialReviewId?: string): number {
  const maxIndex = Math.max(0, reviewIds.length - VISIBLE_REVIEW_COUNT);
  const index = initialReviewId ? reviewIds.indexOf(initialReviewId) : -1;
  return index < 0 ? 0 : Math.min(index, maxIndex);
}
