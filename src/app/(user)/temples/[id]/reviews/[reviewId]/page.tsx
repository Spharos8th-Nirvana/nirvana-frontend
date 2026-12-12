import { notFound } from "next/navigation";
import Link from "next/link";
import { getTemple } from "@/features/temple/api/temple-api";
import { getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import {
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
      </article>
    </main>
  );
}
