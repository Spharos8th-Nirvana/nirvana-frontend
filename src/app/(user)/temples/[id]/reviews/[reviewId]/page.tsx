import { notFound } from "next/navigation";
import Link from "next/link";
import { getTemple } from "@/features/temple/api/temple-api";
import { getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import { getReviewListState } from "@/features/review/api/review-list-api";
import {
  buildReviewDetailHref,
  getReviewOriginProgram,
  resolveReviewListHref,
  type ReviewDetailSearchParams,
} from "@/features/review/utils/review-links";
import { formatDate } from "@/shared/utils/format-date";

/** 후기는 커뮤니티의 REVIEW 게시판 글입니다. */
const REVIEW_BOARD_CODE = "REVIEW";

type ReviewDetailPageProps = {
  params: Promise<{
    /** 사찰 UUID */
    id: string;
    /** 후기 글 UUID (postUuid) */
    reviewId: string;
  }>;
  /** 프로그램 상세에서 왔으면 from=program&program={프로그램 UUID} ("목록으로"가 돌아갈 곳) */
  searchParams: Promise<ReviewDetailSearchParams>;
};

/** 후기를 보여 줄 수 없을 때 (삭제·숨김 후기, 서버 오류) */
function ReviewMessage({ message, listHref }: { message: string; listHref: string }) {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-[900px] rounded-lg bg-white p-10 text-center shadow-sm">
        <p className="text-muted">{message}</p>
        <Link href={listHref} className="mt-6 inline-block text-primary hover:underline">
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

export default async function ReviewDetailPage({ params, searchParams }: ReviewDetailPageProps) {
  const [{ id, reviewId }, search] = await Promise.all([params, searchParams]);

  const temple = await getTemple(id);
  if (!temple) {
    notFound();
  }
  const listHref = resolveReviewListHref(temple.templeUuid, search, reviewId);

  // 이전·다음 후기: 들어온 화면과 같은 목록(프로그램 또는 사찰 후기, 최신 공개 순)에서 앞뒤 후기를 찾습니다.
  // 목록을 못 불러오면 오류 없이 빈 목록이 오고, 이동 버튼만 빠집니다.
  const originProgram = getReviewOriginProgram(search);
  const reviewListPromise = getReviewListState(
    originProgram ? { programUuid: originProgram } : { templeUuid: temple.templeUuid },
  );

  let post;
  try {
    post = await getPost(reviewId);
  } catch (error) {
    // 400: 주소의 후기 번호 모양이 틀림, 404: 없는 후기
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      notFound();
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[review] 후기를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return <ReviewMessage message={getLoadErrorMessage(error)} listHref={listHref} />;
  }

  if (!post.viewable) {
    return <ReviewMessage message="삭제되었거나 볼 수 없는 후기입니다." listHref={listHref} />;
  }
  // 후기 게시판 글이 아니면(커뮤니티 일반 글 등) 이 주소로는 보여 주지 않습니다.
  if (post.boardCode !== REVIEW_BOARD_CODE) {
    notFound();
  }

  const { reviews } = await reviewListPromise;
  const currentIndex = reviews.findIndex((review) => review.postUuid === reviewId);
  // 목록에 이 후기가 없으면(앞쪽 일부 밖의 후기 등) 이동 버튼을 보여 주지 않습니다.
  const previous = currentIndex > 0 ? reviews[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 ? reviews[currentIndex + 1] : undefined;
  const toAdjacentHref = (review: (typeof reviews)[number]) =>
    buildReviewDetailHref(review, originProgram ?? undefined);

  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <article className="mx-auto max-w-[900px] rounded-lg bg-white p-6 shadow-sm md:p-10">
        <p className="mb-2 text-sm font-semibold text-primary">{temple.name} 체험 리뷰</p>
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-primary">{post.title}</h1>

          <Link
            href={listHref}
            className="shrink-0 rounded-md border border-border px-5 py-2 text-sm text-primary hover:font-bold"
          >
            목록으로
          </Link>
        </div>

        <div className="mb-8 flex flex-wrap gap-3 text-sm text-muted">
          <span>{post.authorName}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedAt ?? post.createdAt}>
            {formatDate(post.publishedAt ?? post.createdAt)}
          </time>
        </div>

        <div
          className="review-content text-primary leading-8"
          dangerouslySetInnerHTML={{
            __html: sanitizeContentHtml(post.content),
          }}
        />

        {(previous || next) && (
          <nav
            aria-label="다른 후기"
            className="mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={toAdjacentHref(previous)}
                className="group flex min-w-0 flex-col gap-1 py-5 sm:pr-6"
              >
                <span className="text-xs text-muted">← 이전 후기</span>
                <span className="truncate font-semibold text-primary group-hover:underline">
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <Link
                href={toAdjacentHref(next)}
                // 이전 후기가 있을 때만 사이에 구분선을 넣습니다.
                className={`group flex min-w-0 flex-col gap-1 border-border py-5 text-right sm:pl-6 ${
                  previous ? "border-t sm:border-t-0 sm:border-l" : ""
                }`}
              >
                <span className="text-xs text-muted">다음 후기 →</span>
                <span className="truncate font-semibold text-primary group-hover:underline">
                  {next.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </main>
  );
}
