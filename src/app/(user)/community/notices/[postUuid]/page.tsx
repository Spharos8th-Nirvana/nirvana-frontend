import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { formatDate } from "@/shared/utils/format-date";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import {
  getLoadErrorMessage,
  getPost,
  getPosts,
  NOTICE_BOARD_CODE,
} from "@/features/community/api/community-api";

type NoticeDetailPageProps = {
  params: Promise<{ postUuid: string }>;
};

/** 이전·다음 공지를 찾을 때 받는 최신 공지 수 (API 최대값) */
const NEIGHBOR_NOTICE_COUNT = 100;

function NoticeHero() {
  return (
    <PageHero
      editorialTypography
      title="공지사항"
      description="너바나의 새로운 소식과 중요한 안내를 확인하세요."
      image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
    />
  );
}

/** 공지를 보여 줄 수 없을 때 (없는 글, 삭제·숨김 글, 서버 오류) */
function NoticeMessage({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background">
      <NoticeHero />
      <div className="mx-auto max-w-5xl px-6 py-20 text-center">
        <p className="text-muted">{message}</p>
        <Link href="/community/notices" className="mt-6 inline-block text-primary hover:underline">
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

export default async function NoticeDetailPage({ params }: NoticeDetailPageProps) {
  const { postUuid } = await params;
  const [postResult, listResult] = await Promise.allSettled([
    getPost(postUuid),
    // 이전·다음 공지 API가 없어 최신 공지 목록에서 찾습니다.
    getPosts(NOTICE_BOARD_CODE, { sortBy: "LATEST", page: 0, size: NEIGHBOR_NOTICE_COUNT }),
  ]);

  if (postResult.status === "rejected") {
    const error = postResult.reason;
    // 400: 주소의 글 번호 모양이 틀림, 404: 없는 글
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return <NoticeMessage message="공지사항을 찾을 수 없습니다." />;
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 공지를 불러오지 못했습니다.", String(error));
    return <NoticeMessage message={getLoadErrorMessage(error)} />;
  }

  const notice = postResult.value;
  if (!notice.viewable) {
    return <NoticeMessage message="삭제되었거나 볼 수 없는 공지사항입니다." />;
  }
  // 다른 게시판 글은 공지 주소로 보여 주지 않습니다.
  if (notice.boardCode !== NOTICE_BOARD_CODE) {
    return <NoticeMessage message="공지사항을 찾을 수 없습니다." />;
  }

  const notices = listResult.status === "fulfilled" ? listResult.value.content : [];
  const currentIndex = notices.findIndex((item) => item.postUuid === notice.postUuid);
  // 목록은 최신순이라 앞쪽이 다음 글(더 최근), 뒤쪽이 이전 글입니다.
  const nextNotice = currentIndex > 0 ? notices[currentIndex - 1] : undefined;
  const previousNotice = currentIndex >= 0 ? notices[currentIndex + 1] : undefined;

  return (
    <main className="min-h-screen bg-background">
      <NoticeHero />

      <div className="mx-auto max-w-5xl px-6 py-16">
        <section className="border-y border-border py-8">
          <h1 className="text-2xl font-semibold text-ink">{notice.title}</h1>
          <div className="mt-4 flex gap-6 text-sm text-muted">
            <span>{notice.authorName}</span>
            <span>{formatDate(notice.publishedAt ?? notice.createdAt)}</span>
            <span>조회수 {notice.viewCount}</span>
          </div>
        </section>

        <section
          className="min-h-80 border-b border-border py-10 leading-8 text-ink [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-6 [&_li]:list-disc [&_p]:mb-4"
          dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(notice.content) }}
        />

        <section className="mt-8 divide-y divide-border border-y border-border">
          <div className="flex items-center gap-6 py-5 text-sm">
            <span className="w-16 shrink-0 text-muted">다음 글</span>
            {nextNotice ? (
              <Link
                href={`/community/notices/${nextNotice.postUuid}`}
                className="text-ink hover:text-primary"
              >
                {nextNotice.title}
              </Link>
            ) : (
              <span className="text-muted">다음 글이 없습니다.</span>
            )}
          </div>

          <div className="flex items-center gap-6 py-5 text-sm">
            <span className="w-16 shrink-0 text-muted">이전 글</span>
            {previousNotice ? (
              <Link
                href={`/community/notices/${previousNotice.postUuid}`}
                className="text-ink hover:text-primary"
              >
                {previousNotice.title}
              </Link>
            ) : (
              <span className="text-muted">이전 글이 없습니다.</span>
            )}
          </div>
        </section>

        <div className="mt-8 flex justify-end">
          <Link
            href="/community/notices"
            className="border border-border px-6 py-3 text-sm hover:bg-surface"
          >
            목록으로
          </Link>
        </div>
      </div>
    </main>
  );
}
