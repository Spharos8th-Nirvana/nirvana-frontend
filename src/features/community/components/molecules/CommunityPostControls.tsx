import Form from "next/form";
import Link from "next/link";
import type { CommunityCategory } from "@/features/community/types/community";
import CommunitySortSelect from "@/features/community/components/atoms/CommunitySortSelect";
import {
  buildCommunityListHref,
  KEYWORD_MAX_LENGTH,
  type CommunityListQuery,
} from "@/features/community/utils/community-list-query";

type CommunityPostControlsProps = {
  categories: CommunityCategory[];
  query: CommunityListQuery;
};

/** 카테고리·정렬·제목 검색. 고른 조건은 주소(?category=&sort=&keyword=)에 담깁니다. */
export default function CommunityPostControls({ categories, query }: CommunityPostControlsProps) {
  const categoryLinks = [
    { categoryUuid: null, name: "전체" },
    ...categories.map(({ categoryUuid, name }) => ({ categoryUuid, name })),
  ];

  return (
    <>
      <div className="flex flex-wrap gap-3 border-b border-border pb-6">
        {categoryLinks.map((category) => {
          const isActive = query.category === category.categoryUuid;

          return (
            <Link
              key={category.categoryUuid ?? "all"}
              href={buildCommunityListHref({
                ...query,
                category: category.categoryUuid,
                page: 1,
              })}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-sm border px-5 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-primary bg-primary !text-white"
                  : "border-border bg-white text-muted hover:border-primary hover:text-primary"
              }`}
            >
              {category.name}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CommunitySortSelect query={query} />

        {/* 검색하면 1쪽부터 다시 봅니다. 고른 카테고리·정렬은 그대로 둡니다. */}
        <Form action="/community" className="flex w-full max-w-xl sm:w-auto">
          {query.category && <input type="hidden" name="category" value={query.category} />}
          {query.sort === "likes" && <input type="hidden" name="sort" value="likes" />}
          <label htmlFor="community-keyword" className="sr-only">
            제목 검색
          </label>
          <input
            key={query.keyword}
            id="community-keyword"
            type="search"
            name="keyword"
            defaultValue={query.keyword}
            maxLength={KEYWORD_MAX_LENGTH}
            placeholder="게시글 제목을 검색하세요."
            className="min-w-0 flex-1 border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary sm:w-80"
          />
          <button
            type="submit"
            className="bg-primary px-5 text-sm font-semibold !text-white transition-colors hover:bg-primary-hover"
          >
            검색
          </button>
        </Form>
      </div>
    </>
  );
}
