import type { CommunityPostSummary } from "@/features/community/types/community";
import CommunityPostTable from "@/features/community/components/organisms/CommunityPostTable";

type CommunityNoticeListProps = {
  notices: CommunityPostSummary[];
  /** 첫 줄의 번호. 전체 공지 수에서 거꾸로 셉니다. */
  firstNumber: number;
  /** 공지가 없거나 불러오지 못했을 때 보일 문구 */
  emptyMessage: string;
};

function noticeHref(postUuid: string): string {
  return `/community/notices/${postUuid}`;
}

/** 공지사항 목록. 커뮤니티 목록과 같은 표 모양을 씁니다. */
export default function CommunityNoticeList({
  notices,
  firstNumber,
  emptyMessage,
}: CommunityNoticeListProps) {
  return (
    <CommunityPostTable
      posts={notices}
      firstNumber={firstNumber}
      emptyMessage={emptyMessage}
      postHrefOf={noticeHref}
      categoryLabel="공지사항"
      showEngagement={false}
    />
  );
}
