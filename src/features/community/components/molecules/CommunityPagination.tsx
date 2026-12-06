type CommunityPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function CommunityPagination({
  currentPage,
  totalPages,
  onPageChange,
}: CommunityPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label="게시글 페이지" className="mt-8 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-muted"
      >
        이전
      </button>

      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          type="button"
          aria-current={currentPage === page ? "page" : undefined}
          onClick={() => onPageChange(page)}
          className={`flex size-10 items-center justify-center rounded-full text-sm transition-colors ${
            currentPage === page
              ? "bg-primary font-semibold text-white"
              : "text-muted hover:bg-subtle hover:text-primary"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-muted"
      >
        다음
      </button>
    </nav>
  );
}
