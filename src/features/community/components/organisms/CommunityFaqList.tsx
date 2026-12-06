import type { CommunityFaq } from "@/features/community/data/community-faqs";
import FaqItem from "@/features/community/components/molecules/FaqItem";

type CommunityFaqListProps = {
  faqs: CommunityFaq[];
};

export default function CommunityFaqList({ faqs }: CommunityFaqListProps) {
  if (faqs.length === 0) {
    return <p className="rounded-2xl bg-surface py-16 text-center text-sm text-muted">등록된 질문이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col gap-2 md:gap-2.5">
      {faqs.map((faq) => (
        <li key={faq.id} id={`faq-${faq.id}`}>
          <FaqItem faq={faq} />
        </li>
      ))}
    </ul>
  );
}
