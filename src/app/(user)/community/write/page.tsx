import PageHero from "@/shared/components/layout/PageHero";
import CommunityNavigation from "@/features/community/components/molecules/CommunityNavigation";
import CommunityWriteTemplate from "@/features/community/components/templates/CommunityWriteTemplate";

export default function CommunityWritePage() {
  return (
    <main className="min-h-screen bg-background">
      <PageHero title="커뮤니티" description="너바나에서 다양한 경험과 이야기를 나눠보세요." image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg" />
      <CommunityNavigation activePage="community" />
      <CommunityWriteTemplate />
    </main>
  );
}
