type TermsDetailsProps = {
  /** 약관 이름 (내용 영역의 화면 낭독기 이름) */
  title: string;
  /** 약관 본문. 줄바꿈을 그대로 보여 줍니다. */
  content: string;
  /** 같은 name끼리는 한 번에 하나만 열립니다. (예: "signup-terms") */
  group: string;
};

/**
 * 약관 "내용 보기" 여닫기. 자주 묻는 질문과 같은 모양입니다: 둥근 + 버튼이 열리면 ×로 돕니다.
 * <details>라서 JavaScript 없이 동작하고, 펼침·접힘 움직임은 globals.css의 [data-accordion]이 맡습니다(FAQ와 같은 값). 긴 약관은 정해진 높이 안에서 스크롤하고, 키보드로도 스크롤할 수 있습니다.
 * (회원가입 약관, 예약 약관에서 함께 씀)
 */
export default function TermsDetails({ title, content, group }: TermsDetailsProps) {
  return (
    <details
      name={group}
      data-accordion
      className="group border-t border-border has-[summary:focus-visible]:outline-2 has-[summary:focus-visible]:outline-offset-2 has-[summary:focus-visible]:outline-primary"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 text-xs text-muted transition-colors hover:text-ink focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span className="flex-1">
          <span className="group-open:hidden">내용 보기</span>
          <span className="hidden group-open:inline">내용 닫기</span>
        </span>
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage-07 text-white transition-[transform,background-color] duration-200 ease-out group-hover:bg-primary-hover group-open:rotate-45 group-open:bg-primary!"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M8 2.5v11M2.5 8h11" />
          </svg>
        </span>
      </summary>

      <div className="mx-5 border-t border-border/70 pt-3 pb-4">
        <div
          tabIndex={0}
          role="region"
          aria-label={`${title} 내용`}
          className="max-h-60 overflow-y-auto pr-2 text-xs leading-6 whitespace-pre-line text-muted focus-visible:outline-2 focus-visible:outline-primary"
        >
          {content}
        </div>
      </div>
    </details>
  );
}
