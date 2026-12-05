import Link from "next/link";
import {
  buildCommunityListHref,
  type CommunityListQuery,
} from "@/features/community/utils/community-list-query";

type CommunityPaginationProps = {
  query: CommunityListQuery;
  totalPages: number;
};

/** 한 번에 보일 쪽 번호 수 */
const PAGE_WINDOW = 10;

/** 쪽 이동. 쪽 번호는 1부터이고, 지금 조건을 담은 주소로 이동합니다. */
export default function CommunityPagination({ query, totalPages }: CommunityPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const currentPage = Math.min(query.page, totalPages);
  // 1~10, 11~20처럼 10쪽씩 묶어서 보여 줍니다.
  const firstPage = Math.floor((currentPage - 1) / PAGE_WINDOW) * PAGE_WINDOW + 1;
  const lastPage = Math.min(firstPage + PAGE_WINDOW - 1, totalPages);
  const pages = Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index);
  const hrefOf = (page: number) => buildCommunityListHref({ ...query, page });

  const stepClassName = "border border-border px-4 py-2 text-sm text-muted";
  const disabledClassName = `${stepClassName} cursor-not-allowed opacity-30`;

  return (
    <nav aria-label="게시글 페이지" className="mt-8 flex items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={hrefOf(currentPage - 1)} className={`${stepClassName} hover:border-primary`}>
          이전
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClassName}>
          이전
        </span>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={hrefOf(page)}
          aria-current={currentPage === page ? "page" : undefined}
          className={`border px-4 py-2 text-sm ${
            currentPage === page
              ? "border-primary bg-primary !text-white"
              : "border-border bg-white text-muted hover:border-primary"
          }`}
        >
          {page}
        </Link>
      ))}

      {currentPage < totalPages ? (
        <Link href={hrefOf(currentPage + 1)} className={`${stepClassName} hover:border-primary`}>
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
