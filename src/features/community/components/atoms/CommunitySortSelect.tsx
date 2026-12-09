"use client";

import { useRouter } from "next/navigation";
import SelectField from "@/shared/components/ui/SelectField";
import {
  buildCommunityListHref,
  type CommunityListQuery,
} from "@/features/community/utils/community-list-query";

type CommunitySortSelectProps = {
  query: CommunityListQuery;
};

/** 정렬 고르기. 고르면 같은 조건에 정렬만 바꾼 주소의 1쪽으로 이동합니다. */
export default function CommunitySortSelect({ query }: CommunitySortSelectProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="community-sort" className="text-sm text-muted">
        정렬
      </label>
      <SelectField
        id="community-sort"
        value={query.sort}
        wrapperClassName="w-32"
        className="h-11 rounded-full! pl-4"
        onChange={(event) => {
          const sort = event.target.value === "likes" ? "likes" : "latest";
          // 정렬만 바뀌므로 화면을 맨 위로 올리지 않습니다.
          router.push(buildCommunityListHref({ ...query, sort, page: 1 }), { scroll: false });
        }}
      >
        <option value="latest">최신순</option>
        <option value="likes">좋아요순</option>
      </SelectField>
    </div>
  );
}
