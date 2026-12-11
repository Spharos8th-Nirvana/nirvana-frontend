/**
 * 후기 작성 타입.
 * DB nirvana_community.reviewEligibilities(작성 자격), posts(제목·내용), reviewDetails(예약 연결)를 참고했습니다.
 * 실제 요청·응답 타입은 후기 API(Swagger) 확정 후 맞춥니다.
 */

/** 후기 작성 자격 = 체험을 마친 예약 하나. DB reviewEligibilities 칸 이름을 그대로 씁니다. */
export type ReviewEligibility = {
  bookingUuid: string;
  templeName: string;
  programTitle: string;
  /** 후기 작성 시각. null이면 아직 쓸 수 있습니다. */
  consumedAt: string | null;
};

/** 입력값. content는 에디터가 만든 HTML입니다. */
export type ReviewFormValues = {
  title: string;
  content: string;
};

export type ReviewFormErrors = Partial<Record<keyof ReviewFormValues, string>>;

/** 후기 등록 요청 */
export type CreateReviewRequest = ReviewFormValues & {
  bookingUuid: string;
};

/** not-eligible: 쓸 수 없는 예약(없음, 이미 씀) / error: 그 밖의 오류 */
export type CreateReviewResult = { ok: true } | { ok: false; reason: "not-eligible" | "error" };

/** 내가 쓴 후기 하나. DB posts(제목·내용·작성일) + reviewDetails(예약 연결) 기준. 사찰명·체험명을 어떻게 받을지는 API 확정 후 맞춥니다. */
export type MyReview = {
  postUuid: string;
  bookingUuid: string;
  templeName: string;
  programTitle: string;
  title: string;
  /** 정제된 HTML */
  content: string;
  createdAt: string;
};

/** 후기 작성 화면에 어디서 들어왔는지 (뒤로 가기·취소가 돌아갈 곳) */
export type ReviewWriteFrom = "bookings" | "reviews";

/**
 * 사찰·프로그램 상세의 후기 목록 항목. GET /api/v1/reviews (로그인 없이 부름)
 * 본문은 오지 않고, 사찰·프로그램 이름 대신 UUID가 옵니다. 시각은 UTC + Z입니다.
 */
export type ReviewSummary = {
  postUuid: string;
  title: string;
  authorName: string;
  thumbnailMediaUuid: string | null;
  /** 대표 사진 주소. 없으면 null */
  thumbnailUrl: string | null;
  /** 공개 시각 */
  publishedAt: string;
  templeUuid: string;
  programUuid: string;
};

/** 후기 목록(페이지) 응답. page는 0부터 셉니다. 최신 공개 순서로 옵니다. */
export type ReviewPage = {
  content: ReviewSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/** 상세 화면에 넘기는 후기 목록. 불러오지 못하면 loadFailed가 true이고 목록은 비어 있습니다. */
export type ReviewListState = {
  reviews: ReviewSummary[];
  totalCount: number;
  loadFailed: boolean;
};
