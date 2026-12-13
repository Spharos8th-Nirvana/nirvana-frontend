import Link from "next/link";
import type { ReactNode } from "react";
import { COMMUNITY_MENU_HASH } from "@/features/community/components/molecules/CommunityNavigation";

type CommunityPaginationProps = {
  /** 지금 쪽 (1부터) */
  currentPage: number;
  totalPages: number;
  /** 쪽 번호로 이동할 주소를 만듭니다. (목록마다 주소 조건이 달라서 밖에서 받음) */
  hrefOf: (page: number) => string;
};

/** 한 번에 보일 쪽 번호 수 (넓은 화면). 넓은 화면의 «, »도 이만큼 건너뜁니다. */
const PAGE_WINDOW = 10;
/** 좁은 화면에서 보일 쪽 번호 수. 10쪽 묶음 안에서 5쪽씩 나눠 보여 주고, 좁은 화면의 «, »도 이만큼 건너뜁니다. */
const MOBILE_PAGE_WINDOW = 5;

/** 화살표 모양 (24×24 기준 선) */
const ARROW_PATHS = {
  prev: ["m15 18-6-6 6-6"],
  next: ["m9 18 6-6-6-6"],
  prevGroup: ["m11 17-5-5 5-5", "m18 17-5-5 5-5"],
  nextGroup: ["m6 17 5-5-5-5", "m13 17 5-5-5-5"],
} as const;

type ArrowIconProps = {
  direction: keyof typeof ARROW_PATHS;
  /** 보이는 화면 폭 등 덧붙일 클래스 */
  className?: string;
};

function ArrowIcon({ direction, className = "" }: ArrowIconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-5 ${className}`}
    >
      {ARROW_PATHS[direction].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

type PageStepProps = {
  /** 이동할 주소. 갈 쪽이 없으면 null */
  href: string | null;
  /** 크기·보이는 화면 폭 */
  className: string;
  children: ReactNode;
};

/** 이전·다음·묶음 이동 버튼. 갈 쪽이 없으면 누를 수 없는 모양으로 보여 줍니다. */
function PageStep({ href, className, children }: PageStepProps) {
  const baseClassName = `${className} shrink-0 items-center justify-center whitespace-nowrap rounded-full text-sm`;

  if (!href) {
    return (
      <span aria-disabled="true" className={`${baseClassName} cursor-not-allowed text-muted/50`}>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={`${baseClassName} text-ink-control transition-colors hover:bg-subtle hover:text-primary`}
    >
      {children}
    </Link>
  );
}

/** 쪽 이동. 쪽 번호는 1부터입니다. */
export default function CommunityPagination({
  currentPage: requestedPage,
  totalPages,
  hrefOf,
}: CommunityPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const currentPage = Math.min(requestedPage, totalPages);
  // 1~10, 11~20처럼 10쪽씩 묶어서 보여 줍니다.
  const firstPage = Math.floor((currentPage - 1) / PAGE_WINDOW) * PAGE_WINDOW + 1;
  const lastPage = Math.min(firstPage + PAGE_WINDOW - 1, totalPages);
  const pages = Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index);

  // 좁은 화면은 1~5, 6~10처럼 지금 쪽이 들어 있는 5쪽만 보여 줍니다.
  const mobileFirstPage =
    Math.floor((currentPage - 1) / MOBILE_PAGE_WINDOW) * MOBILE_PAGE_WINDOW + 1;
  const mobileLastPage = mobileFirstPage + MOBILE_PAGE_WINDOW - 1;

  // 쪽을 옮겨도 위쪽 큰 사진을 건너뛰고 메뉴 줄부터 보이게 합니다.
  const pageHref = (page: number) => `${hrefOf(page)}${COMMUNITY_MENU_HASH}`;

  // «, »는 앞뒤 묶음의 첫 쪽으로 갑니다. 갈 묶음이 있을 때만 보입니다.
  // 넓은 화면은 10쪽 묶음, 좁은 화면은 5쪽 묶음이라 따로 계산합니다.
  const hasPrevGroup = firstPage > 1;
  const hasNextGroup = lastPage < totalPages;
  const hasMobilePrevGroup = mobileFirstPage > 1;
  const hasMobileNextGroup = mobileLastPage < totalPages;

  // 좁은 화면은 칸이 최대 9개라 32px 동그라미, 넓은 화면은 공용 페이지 번호와 같은 36px입니다.
  // 이전/다음은 좁은 화면에서 화살표만, 넓은 화면에서 글자만 보입니다.
  const mobileGroupStepClassName = "flex size-8 sm:hidden";
  const groupStepClassName = "hidden size-9 sm:flex";
  const stepClassName = "flex size-8 sm:h-9 sm:w-auto sm:px-4";

  return (
    <nav
      aria-label="게시글 페이지"
      className="mt-8 flex items-center justify-center gap-0.5 sm:gap-2"
    >
      {hasMobilePrevGroup && (
        <PageStep
          href={pageHref(mobileFirstPage - MOBILE_PAGE_WINDOW)}
          className={mobileGroupStepClassName}
        >
          <ArrowIcon direction="prevGroup" />
          <span className="sr-only">이전 {MOBILE_PAGE_WINDOW}쪽</span>
        </PageStep>
      )}
      {hasPrevGroup && (
        <PageStep href={pageHref(firstPage - PAGE_WINDOW)} className={groupStepClassName}>
          <ArrowIcon direction="prevGroup" />
          <span className="sr-only">이전 {PAGE_WINDOW}쪽</span>
        </PageStep>
      )}

      <PageStep href={currentPage > 1 ? pageHref(currentPage - 1) : null} className={stepClassName}>
        <ArrowIcon direction="prev" className="sm:hidden" />
        <span className="sr-only sm:not-sr-only">이전</span>
      </PageStep>

      {pages.map((page) => {
        const isMobileVisible = page >= mobileFirstPage && page <= mobileLastPage;

        return (
          <Link
            key={page}
            href={pageHref(page)}
            aria-current={currentPage === page ? "page" : undefined}
            className={`${isMobileVisible ? "flex" : "hidden sm:flex"} size-8 shrink-0 items-center justify-center rounded-full text-sm transition-colors sm:size-9 ${
              currentPage === page
                ? "bg-primary font-semibold !text-white"
                : "text-ink-control hover:bg-subtle hover:text-primary"
            }`}
          >
            {page}
          </Link>
        );
      })}

      <PageStep
        href={currentPage < totalPages ? pageHref(currentPage + 1) : null}
        className={stepClassName}
      >
        <span className="sr-only sm:not-sr-only">다음</span>
        <ArrowIcon direction="next" className="sm:hidden" />
      </PageStep>

      {hasMobileNextGroup && (
        <PageStep href={pageHref(mobileLastPage + 1)} className={mobileGroupStepClassName}>
          <ArrowIcon direction="nextGroup" />
          <span className="sr-only">다음 {MOBILE_PAGE_WINDOW}쪽</span>
        </PageStep>
      )}
      {hasNextGroup && (
        <PageStep href={pageHref(lastPage + 1)} className={groupStepClassName}>
          <ArrowIcon direction="nextGroup" />
          <span className="sr-only">다음 {PAGE_WINDOW}쪽</span>
        </PageStep>
      )}
    </nav>
  );
}
