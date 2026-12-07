import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import FaqSpeechBubble from "@/features/community/components/atoms/FaqSpeechBubble";
import CommunityNavigation from "@/features/community/components/molecules/CommunityNavigation";
import CommunityFaqList from "@/features/community/components/organisms/CommunityFaqList";
import type { CommunityFaq } from "@/features/community/data/community-faqs";

type CommunityFaqTemplateProps = {
  faqs: CommunityFaq[];
};

export default function CommunityFaqTemplate({ faqs }: CommunityFaqTemplateProps) {
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="자주 묻는 질문"
        description="템플스테이를 준비하며 궁금한 점을 모았어요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <CommunityNavigation activePage="faq" />

      {/* 커뮤니티·공지사항과 같은 배경·여백·제목 구조 */}
      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="flex items-start justify-between gap-6">
          <div className="mb-10">
            <h1 className="text-2xl font-bold text-ink">자주 묻는 질문</h1>
            <p className="mt-3 text-sm text-muted">템플스테이를 준비하며 자주 받는 질문에 답해 드려요.</p>
          </div>
          <div className="hidden md:block">
            <FaqSpeechBubble />
          </div>
        </div>

        <CommunityFaqList faqs={faqs} />

        <div className="mt-12 flex flex-col items-center gap-4 text-center md:mt-16">
          <p className="text-sm text-muted">찾는 답이 없나요? 직접 물어보세요.</p>
          <Link
            href="/support/inquiry"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            1:1 문의하기
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
