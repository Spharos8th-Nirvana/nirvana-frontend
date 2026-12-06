import type { CommunityNotice } from "@/features/community/data/community-notices";
import CommunityPostTable from "@/features/community/components/organisms/CommunityPostTable";

type CommunityNoticeListProps = {
  notices: CommunityNotice[];
};

export default function CommunityNoticeList({ notices }: CommunityNoticeListProps) {
  return (
    <CommunityPostTable notices={notices} linkNotices plainPinnedNotices emptyMessage="등록된 공지사항이 없습니다." />
  );
}
