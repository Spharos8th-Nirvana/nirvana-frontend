import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { communityNotices } from "@/features/community/data/community-notices";
import { sortCommunityNotices } from "@/features/community/utils/sort-notices";
import CommunityArticle from "@/features/community/components/templates/CommunityArticle";

type NoticeDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NoticeDetailPage({ params }: NoticeDetailPageProps) {
  const { id } = await params;
  const sortedNotices = sortCommunityNotices(communityNotices);
  const currentIndex = sortedNotices.findIndex((item) => item.id === Number(id));
  const notice = sortedNotices[currentIndex];
  const previousNotice = sortedNotices[currentIndex + 1];
  const nextNotice = sortedNotices[currentIndex - 1];

  if (!notice) {
    return (
      <main className="min-h-screen bg-background">
        <PageHero
          title="공지사항"
          description="너바나의 새로운 소식과 중요한 안내를 확인하세요."
          image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
        />
        <div className="mx-auto max-w-5xl px-6 py-20 text-center">
          <p className="text-muted">공지사항을 찾을 수 없습니다.</p>
          <Link
            href="/community/notices"
            className="mt-6 inline-block text-primary hover:underline"
          >
            목록으로 돌아가기
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="공지사항"
        description="너바나의 새로운 소식과 중요한 안내를 확인하세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <CommunityArticle
        key={notice.id}
        listHref="/community/notices"
        category="공지사항"
        title={notice.title}
        author="관리자"
        date={notice.createdAt}
        views={notice.views}
        content={notice.content}
        preserveLineBreaks
      >
        <nav aria-label="공지사항 글 이동" className="mt-6">
          <ul className="divide-y divide-border/60 border-y border-border/60 text-sm">
            {[
              { label: "다음 글", notice: nextNotice },
              { label: "이전 글", notice: previousNotice },
            ].map(({ label, notice: adjacentNotice }) => (
              <li key={label} className="grid grid-cols-[4rem_minmax(0,1fr)] items-baseline gap-3 py-3">
                <span className="font-medium text-muted">{label}</span>
                {adjacentNotice ? (
                  <Link
                    href={`/community/notices/${adjacentNotice.id}`}
                    className="wrap-anywhere font-medium text-ink underline-offset-4 hover:text-primary hover:underline"
                  >
                    {adjacentNotice.title}
                  </Link>
                ) : (
                  <span className="text-muted">{label}이 없습니다.</span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <Link
              href="/community/notices"
              className="rounded-full bg-subtle px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-sage-05 hover:text-primary"
            >
              목록으로
            </Link>
          </div>
        </nav>
      </CommunityArticle>
    </main>
  );
}
