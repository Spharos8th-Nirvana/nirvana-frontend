import CommunityFaqTemplate from "@/features/community/components/templates/CommunityFaqTemplate";
import { communityFaqs } from "@/features/community/data/community-faqs";

export default function CommunityFaqPage() {
  return <CommunityFaqTemplate faqs={communityFaqs} />;
}
