/**
 * 후기 타입. 후기 API(community 서비스) 응답 칸 이름을 그대로 씁니다.
 * - 작성: POST /api/v1/reviews
 * - 수정·삭제: PATCH·DELETE /api/v1/reviews/{postUuid}
 * - 내가 쓴 후기: GET /api/v1/reviews/me
 * - 작성 여부: GET /api/v1/reviews/written
 * 시각은 UTC + Z로 옵니다.
 */

/**
 * 후기를 쓸 수 있는 예약 하나. 작성 가능 목록 API가 따로 없어서 페이지가
 * "내 예약 중 체험 완료(COMPLETED)" + "아직 후기를 쓰지 않음(written=false)"으로 만듭니다.
 */
export type ReviewEligibility = {
  bookingUuid: string;
  templeName: string;
  programTitle: string;
};

/** 입력값. content는 에디터가 만든 HTML입니다. */
export type ReviewFormValues = {
  title: string;
  content: string;
};

export type ReviewFormErrors = Partial<Record<keyof ReviewFormValues, string>>;

/** 후기 등록 요청. 사찰·프로그램은 보내지 않고 백엔드가 작성 자격에서 가져옵니다. */
export type CreateReviewRequest = ReviewFormValues & {
  bookingUuid: string;
  /** 대표 사진. 본문에 넣은 사진 중 하나여야 합니다. 없으면 보내지 않음 */
  thumbnailMediaUuid?: string;
};

/** 후기 등록 응답 (화면에서 쓰는 칸만) */
export type CreateReviewResponse = {
  postUuid: string;
  bookingUuid: string;
  templeUuid: string;
  programUuid: string;
};

/** 후기 등록 결과 (화면 문구는 서버에서 정함) */
export type CreateReviewResult = { ok: true } | { ok: false; message: string };

/** 후기 수정 요청. 대표 사진을 빼고 보내면 대표 사진이 비워집니다. */
export type UpdateReviewRequest = ReviewFormValues & {
  thumbnailMediaUuid?: string;
};

/** 후기 수정·삭제 결과 (화면 문구는 서버에서 정함) */
export type ReviewChangeResult = { ok: true } | { ok: false; message: string };

/** 수정 화면에 넣을 내 후기 */
export type ReviewEditTarget = {
  postUuid: string;
  /** 처음 보여 줄 제목·내용(HTML) */
  initialValues: ReviewFormValues;
};

/** 내가 쓴 후기 한 줄. 본문과 사찰·프로그램 이름은 오지 않습니다. 최근에 쓴 순서로 옵니다. */
export type MyReviewSummary = {
  postUuid: string;
  title: string;
  thumbnailMediaUuid: string | null;
  thumbnailUrl: string | null;
  createdAt: string;
  /** 관리자가 숨긴 후기 */
  hidden: boolean;
  bookingUuid: string;
  templeUuid: string;
  programUuid: string;
};

/** 화면에 보여 줄 내가 쓴 후기. 사찰·프로그램 이름은 페이지가 내 예약 목록에서 찾아 붙입니다. */
export type MyReview = {
  postUuid: string;
  title: string;
  templeName: string;
  programTitle: string;
  createdAt: string;
  hidden: boolean;
  /** 후기 상세 주소 */
  href: string;
};

/** 예약별 후기 작성 여부. 삭제한 후기도 쓴 것으로 봅니다. */
export type ReviewWritten = {
  bookingUuid: string;
  written: boolean;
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
