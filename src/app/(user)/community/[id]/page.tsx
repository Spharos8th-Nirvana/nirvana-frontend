import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { communityPosts } from "@/features/community/data/community-posts";
import CommunityArticle from "@/features/community/components/templates/CommunityArticle";
import CommunityPostEngagement from "@/features/community/components/organisms/CommunityPostEngagement";
import ReportMenu from "@/features/community/components/molecules/ReportMenu";

type CommunityPostDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CommunityPostDetailPage({ params }: CommunityPostDetailPageProps) {
  const { id } = await params;
  const post = communityPosts.find((item) => item.id === Number(id));

  if (!post) {
    return (
      <main className="min-h-screen bg-background">
        <PageHero
          title="커뮤니티"
          description="너바나에서 다양한 경험과 이야기를 나눠보세요."
          image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
        />
        <div className="mx-auto max-w-5xl px-6 py-20 text-center">
          <p className="text-muted">게시글을 찾을 수 없습니다.</p>
          <Link href="/community" className="mt-6 inline-block text-primary hover:underline">
            목록으로 돌아가기
          </Link>
        </div>
      </main>
    );
  }

  // 위치 표시·목록 버튼은 이 글의 분류 목록으로
  const categoryHref = `/community?category=${encodeURIComponent(post.category)}`;
  // 목록(최신순)에서 바로 위 = 더 최근 글, 바로 아래 = 더 예전 글
  const newerPost = communityPosts
    .filter((item) => item.id > post.id)
    .sort((a, b) => a.id - b.id)[0];
  const olderPost = communityPosts
    .filter((item) => item.id < post.id)
    .sort((a, b) => b.id - a.id)[0];

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <CommunityArticle
        key={post.id}
        listHref={categoryHref}
        category={post.category}
        title={post.title}
        author={post.nickname}
        date={post.createdAt}
        views={post.views}
        content={post.content}
        headerAction={<ReportMenu targetLabel="게시글" />}
      >
        <CommunityPostEngagement
          postId={post.id}
          initialLikeCount={post.likes}
          listHref={categoryHref}
          newerHref={newerPost ? `/community/${newerPost.id}` : null}
          olderHref={olderPost ? `/community/${olderPost.id}` : null}
        />
      </CommunityArticle>
    </main>
  );
}
