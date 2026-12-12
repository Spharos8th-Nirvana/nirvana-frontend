import { notFound } from "next/navigation";
import Link from "next/link";
import { getTemple } from "@/features/temple/api/temple-api";
import { getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import { getPrograms } from "@/features/program/api/program-api";
import { getReviewListState } from "@/features/review/api/review-list-api";
import DeleteReviewButton from "@/features/review/components/molecules/DeleteReviewButton";
import {
  REVIEW_BOARD_CODE,
  buildReviewDetailHref,
  getReviewOriginProgram,
  resolveReviewListHref,
  type ReviewDetailSearchParams,
} from "@/features/review/utils/review-links";
import { formatDate } from "@/shared/utils/format-date";

/**
 * 후기 본문 (에디터가 만든 HTML) 스타일. 팀 설명 글꼴(아리타돋움)에 줄 간격을 넉넉히 두고,
 * 소제목은 굵게 구분하고 사진은 둥근 모서리·여백·최대 높이를 줍니다.
 */
const REVIEW_BODY =
  "font-section-description text-[15px] leading-8 text-ink/85 md:text-base [&>*:first-child]:mt-0 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-primary [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-primary [&_p]:mb-4 [&_img]:my-8 [&_img]:max-h-[480px] [&_img]:w-full [&_img]:rounded-2xl [&_img]:object-cover";

/** 내 후기의 수정·삭제 버튼 (마이페이지 후기 관리와 같은 모양) */
const OWNER_ACTION =
  "cursor-pointer rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold transition-colors hover:border-primary hover:bg-subtle";

/** 이전·다음 후기 카드 */
const ADJACENT_CARD =
  "flex min-w-0 flex-col gap-1.5 rounded-2xl bg-white px-6 py-5 transition-colors duration-150 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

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
  // 프로그램 이름을 찾을 사찰 프로그램 목록. 못 불러오면 프로그램 이름만 빼고 보여 줍니다.
  const programsPromise = getPrograms(temple.templeUuid).catch((error: unknown) => {
    console.error(
      "[review] 사찰 프로그램 목록을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return [];
  });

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

  // 프로그램 이름: 이 후기의 programUuid로 사찰 프로그램 목록에서 찾습니다.
  const current = currentIndex >= 0 ? reviews[currentIndex] : undefined;
  const programName = current
    ? (await programsPromise).find((program) => program.programUuid === current.programUuid)?.name
    : undefined;

  return (
    <main className="min-h-screen bg-background px-4 pt-10 pb-20 md:pt-14 md:pb-28">
      <div className="mx-auto max-w-[760px] break-keep wrap-break-word">
        <Link
          href={listHref}
          className="inline-flex items-center gap-1.5 text-sm text-ink-nav transition-colors duration-150 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span aria-hidden="true">←</span> 목록으로
        </Link>

        <header className="mt-8 md:mt-10">
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-nav">
            <span className="rounded-full bg-action px-3 py-1 text-xs font-bold text-primary">
              체험 후기
            </span>
            <span>{temple.name}</span>
            {programName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{programName}</span>
              </>
            )}
          </p>
          <h1 className="mt-4 font-section-title text-3xl leading-snug font-normal text-primary md:text-[2.5rem]">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3 text-sm text-muted">
            <p className="flex items-center gap-2">
              <span className="font-medium text-ink">{post.authorName}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt ?? post.createdAt}>
                {formatDate(post.publishedAt ?? post.createdAt)}
              </time>
            </p>
            {/* 화면 표시용 조건입니다. 수정 화면과 삭제 요청에서 서버가 로그인·작성자를 다시 확인합니다. */}
            {post.mine && (
              <div className="ml-auto flex gap-2">
                <Link
                  href={`/mypage/reviews/${encodeURIComponent(post.postUuid)}/edit`}
                  className={`${OWNER_ACTION} text-ink-control`}
                >
                  수정
                </Link>
                <DeleteReviewButton
                  postUuid={post.postUuid}
                  title={post.title}
                  redirectTo="/mypage/reviews"
                  className={`${OWNER_ACTION} text-error`}
                />
              </div>
            )}
          </div>
        </header>

        <article className="mt-8 rounded-3xl bg-white px-6 py-8 md:mt-10 md:px-12 md:py-12">
          <div
            className={REVIEW_BODY}
            dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(post.content) }}
          />
        </article>

        {(previous || next) && (
          <nav aria-label="다른 후기" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {previous ? (
              <Link href={toAdjacentHref(previous)} className={ADJACENT_CARD}>
                <span className="text-xs text-muted">← 이전 후기</span>
                <span className="truncate font-bold text-primary">{previous.title}</span>
              </Link>
            ) : (
              // 이전 후기가 없으면 다음 후기 카드를 오른쪽 칸에 둡니다.
              <span className="hidden sm:block" />
            )}
            {next && (
              <Link href={toAdjacentHref(next)} className={`${ADJACENT_CARD} text-right`}>
                <span className="text-xs text-muted">다음 후기 →</span>
                <span className="truncate font-bold text-primary">{next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
