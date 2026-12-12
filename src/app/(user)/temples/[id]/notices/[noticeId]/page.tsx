import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import { getTemple } from "@/features/temple/api/temple-api";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import { formatDate } from "@/shared/utils/format-date";

export const metadata: Metadata = {
  title: "사찰 소식",
};

/** 후기는 후기 상세(/temples/[id]/reviews/[reviewId])에서 보여 줍니다. */
const REVIEW_BOARD_CODE = "REVIEW";

/** 본문 (에디터가 만든 HTML) 스타일. 후기 상세와 같은 읽기 좋은 간격 */
const NOTICE_BODY =
  "font-section-description text-[15px] leading-8 text-ink/85 md:text-base [&>*:first-child]:mt-0 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-primary [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-primary [&_p]:mb-4 [&_img]:my-8 [&_img]:max-h-[480px] [&_img]:w-full [&_img]:rounded-2xl [&_img]:object-cover";

type NoticeDetailPageProps = {
  params: Promise<{
    /** 사찰 UUID */
    id: string;
    /** 글 UUID (postUuid) */
    noticeId: string;
  }>;
};

/** 글을 보여 줄 수 없을 때 (삭제·숨김 글, 서버 오류) */
function NoticeMessage({ message, listHref }: { message: string; listHref: string }) {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-[900px] rounded-lg bg-white p-10 text-center shadow-sm">
        <p className="text-muted">{message}</p>
        <Link href={listHref} className="mt-6 inline-block text-primary hover:underline">
          사찰로 돌아가기
        </Link>
      </div>
    </main>
  );
}

/**
 * 사찰 게시판 글(공지 등) 따로 보기.
 * 사찰 상세의 "사찰 소식"에서 본문을 못 불러올 때 여기로 옵니다. 글 상세 API(GET /api/v1/posts/{postUuid})를 씁니다.
 */
export default async function TempleNoticeDetailPage({ params }: NoticeDetailPageProps) {
  const { id, noticeId } = await params;

  const temple = await getTemple(id);
  if (!temple) {
    notFound();
  }
  const listHref = `/temples/${encodeURIComponent(temple.templeUuid)}#notices`;

  let post;
  try {
    post = await getPost(noticeId);
  } catch (error) {
    // 400: 주소의 글 번호 모양이 틀림, 404: 없는 글
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      notFound();
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error(
      "[temple] 사찰 게시판 글을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return <NoticeMessage message={getLoadErrorMessage(error)} listHref={listHref} />;
  }

  if (!post.viewable) {
    return <NoticeMessage message="삭제되었거나 볼 수 없는 글입니다." listHref={listHref} />;
  }
  if (post.boardCode === REVIEW_BOARD_CODE) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background px-4 pt-10 pb-20 md:pt-14 md:pb-28">
      <div className="mx-auto max-w-[760px] break-keep wrap-break-word">
        <Link
          href={listHref}
          className="inline-flex items-center gap-1.5 text-sm text-ink-nav transition-colors duration-150 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span aria-hidden="true">←</span> {temple.name}(으)로
        </Link>

        <header className="mt-8 md:mt-10">
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-nav">
            <span className="rounded-full bg-action px-3 py-1 text-xs font-bold text-primary">
              사찰 소식
            </span>
            <span>{temple.name}</span>
          </p>
          <h1 className="mt-4 font-section-title text-3xl leading-snug font-normal text-primary md:text-[2.5rem]">
            {post.title}
          </h1>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <span className="font-medium text-ink">{post.authorName}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt ?? post.createdAt}>
              {formatDate(post.publishedAt ?? post.createdAt)}
            </time>
          </p>
        </header>

        <article className="mt-8 rounded-3xl bg-white px-6 py-8 md:mt-10 md:px-12 md:py-12">
          <div
            className={NOTICE_BODY}
            dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(post.content) }}
          />
        </article>
      </div>
    </main>
  );
}
