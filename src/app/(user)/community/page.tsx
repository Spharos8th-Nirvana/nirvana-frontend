import CommunityListTemplate from "@/features/community/components/templates/CommunityListTemplate";

type CommunityPageProps = {
  searchParams: Promise<{ category?: string }>;
};

/** 커뮤니티 목록. ?category= 로 들어오면 그 분류를 고른 채로 엽니다 (글 상세의 위치 표시·목록 버튼) */
export default async function CommunityPage({ searchParams }: CommunityPageProps) {
  const { category } = await searchParams;
  return <CommunityListTemplate initialCategory={category} />;
}
