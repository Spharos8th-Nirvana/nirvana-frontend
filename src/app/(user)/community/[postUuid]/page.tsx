import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { formatDateTime } from "@/shared/utils/format-date";
import { ApiError } from "@/lib/api/server-api-client";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import { getComments, getLoadErrorMessage, getPost } from "@/features/community/api/community-api";
import CommunityPostEngagement from "@/features/community/components/organisms/CommunityPostEngagement";

type CommunityPostDetailPageProps = {
  params: Promise<{ postUuid: string }>;
};

/** 글을 보여 줄 수 없을 때 (없는 글, 삭제·숨김 글, 서버 오류) */
function PostMessage({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />
      <div className="mx-auto max-w-5xl px-6 py-20 text-center">
        <p className="text-muted">{message}</p>
        <Link href="/community" className="mt-6 inline-block text-primary hover:underline">
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

export default async function CommunityPostDetailPage({ params }: CommunityPostDetailPageProps) {
  const { postUuid } = await params;
  const [postResult, commentsResult] = await Promise.allSettled([
    getPost(postUuid),
    getComments(postUuid),
  ]);

  if (postResult.status === "rejected") {
    const error = postResult.reason;
    // 400: 주소의 글 번호 모양이 틀림, 404: 없는 글이거나 남의 임시저장 글
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return <PostMessage message="게시글을 찾을 수 없습니다." />;
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 게시글을 불러오지 못했습니다.", String(error));
    return <PostMessage message={getLoadErrorMessage(error)} />;
  }

  const post = postResult.value;
  if (!post.viewable) {
    return <PostMessage message="삭제되었거나 볼 수 없는 게시글입니다." />;
  }

  const comments = commentsResult.status === "fulfilled" ? commentsResult.value.content : [];
  if (commentsResult.status === "rejected") {
    console.error("[community] 댓글을 불러오지 못했습니다.", String(commentsResult.reason));
  }

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-5xl px-6 py-16">
        <section className="border-y border-border py-8">
          {post.categoryName && (
            <div className="mb-4 text-sm text-primary">{post.categoryName}</div>
          )}
          <h1 className="text-2xl font-semibold text-ink">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-6 text-sm text-muted">
            <span>{post.authorName}</span>
            <span>{formatDateTime(post.publishedAt ?? post.createdAt)}</span>
            <span>조회수 {post.viewCount}</span>
          </div>
        </section>

        <section
          className="min-h-80 border-b border-border py-10 leading-8 text-ink [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_a]:text-primary [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-sage-03 [&_blockquote]:pl-4 [&_blockquote]:text-muted [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-6 [&_li]:list-disc [&_p]:mb-4"
          dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(post.content) }}
        />

        <CommunityPostEngagement
          initialLikeCount={post.likeCount}
          commentCount={post.commentCount}
          initialComments={comments}
          commentsErrorMessage={
            commentsResult.status === "rejected" ? "댓글을 불러오지 못했어요." : null
          }
        />

        <div className="mt-8 flex justify-end">
          <Link
            href="/community"
            className="border border-border px-6 py-3 text-sm hover:bg-surface"
          >
            목록으로
          </Link>
        </div>
      </div>
    </main>
  );
}
