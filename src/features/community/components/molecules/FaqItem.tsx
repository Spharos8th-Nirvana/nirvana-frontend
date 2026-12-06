import Link from "next/link";
import type { CommunityFaq } from "@/features/community/data/community-faqs";

type FaqItemProps = {
  faq: CommunityFaq;
};

// <details>로 열고 닫아서 JavaScript 없이 동작하는 아코디언 항목.
// 같은 name끼리는 브라우저가 한 번에 하나만 열어 줌 (다른 질문을 열면 앞의 질문이 닫힘).
export default function FaqItem({ faq }: FaqItemProps) {
  return (
    <details name="community-faq" data-faq-item className="group rounded-2xl border border-border/70 bg-surface transition-colors duration-200 hover:border-sage-06 open:border-sage-03! has-[summary:focus-visible]:outline-2 has-[summary:focus-visible]:outline-offset-2 has-[summary:focus-visible]:outline-primary">
      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 md:gap-6 md:px-9 md:py-5 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="shrink-0 font-display text-lg leading-none font-semibold text-sage-07 md:text-xl">
          Q
        </span>
        <span className="min-w-0 flex-1 text-[15px] leading-6 font-semibold text-ink md:text-lg">{faq.question}</span>
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sage-07 text-white transition-[transform,background-color] duration-200 ease-out group-hover:bg-primary-hover group-open:rotate-45 group-open:bg-primary! md:size-8"
        >
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M8 2.5v11M2.5 8h11" />
          </svg>
        </span>
      </summary>

      <div className="mx-5 flex gap-4 border-t border-border/70 pt-4 pb-5 md:mx-9 md:gap-6 md:pt-5 md:pb-7">
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-action font-display text-sm leading-none font-bold text-primary md:size-8 md:text-base"
        >
          A
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-6 font-bold text-ink md:text-base">{faq.summary}</p>
          <p className="mt-3 text-sm leading-7 whitespace-pre-line text-muted">{faq.detail}</p>
          {faq.link && (
            <Link
              href={faq.link.href}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              {faq.link.label}
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </details>
  );
}
