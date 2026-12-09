import Link from "next/link";
import { COMMUNITY_MENU_HASH } from "@/features/community/components/molecules/CommunityNavigation";

type CommunityPaginationProps = {
  /** 지금 쪽 (1부터) */
  currentPage: number;
  totalPages: number;
  /** 쪽 번호로 이동할 주소를 만듭니다. (목록마다 주소 조건이 달라서 밖에서 받음) */
  hrefOf: (page: number) => string;
};

/** 한 번에 보일 쪽 번호 수 (넓은 화면) */
const PAGE_WINDOW = 10;
/** 좁은 화면에서 보일 쪽 번호 수. 10쪽 묶음 안에서 5쪽씩 나눠 보여 줍니다. */
const MOBILE_PAGE_WINDOW = 5;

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

  const stepClassName =
    "shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm text-muted sm:px-4";
  const disabledClassName = `${stepClassName} cursor-not-allowed opacity-30`;

  return (
    <nav
      aria-label="게시글 페이지"
      className="mt-8 flex items-center justify-center gap-1 sm:gap-2"
    >
      {currentPage > 1 ? (
        <Link
          href={pageHref(currentPage - 1)}
          className={`${stepClassName} transition-colors hover:text-primary`}
        >
          이전
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClassName}>
          이전
        </span>
      )}

      {pages.map((page) => {
        const isMobileVisible = page >= mobileFirstPage && page <= mobileLastPage;

        return (
          <Link
            key={page}
            href={pageHref(page)}
            aria-current={currentPage === page ? "page" : undefined}
            className={`${isMobileVisible ? "flex" : "hidden sm:flex"} size-9 shrink-0 items-center justify-center rounded-full text-sm transition-colors sm:size-10 ${
              currentPage === page
                ? "bg-primary font-semibold !text-white"
                : "text-muted hover:bg-subtle hover:text-primary"
            }`}
          >
            {page}
          </Link>
        );
      })}

      {currentPage < totalPages ? (
        <Link
          href={pageHref(currentPage + 1)}
          className={`${stepClassName} transition-colors hover:text-primary`}
        >
          다음
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClassName}>
          다음
        </span>
      )}
    </nav>
  );
}
