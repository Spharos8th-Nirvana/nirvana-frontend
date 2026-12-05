import Link from "next/link";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { formatDate } from "@/shared/utils/format-date";

type CommunityNoticeListProps = {
  notices: CommunityPostSummary[];
  /** 첫 줄의 번호. 전체 공지 수에서 거꾸로 셉니다. */
  firstNumber: number;
  /** 공지가 없거나 불러오지 못했을 때 보일 문구 */
  emptyMessage: string;
};

export default function CommunityNoticeList({
  notices,
  firstNumber,
  emptyMessage,
}: CommunityNoticeListProps) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[700px]">
        <div className="grid grid-cols-[80px_minmax(320px,1fr)_140px_100px] border-y border-border bg-subtle py-4 text-center text-sm font-semibold text-ink">
          <span>번호</span>
          <span>제목</span>
          <span>날짜</span>
          <span>조회수</span>
        </div>

        {notices.map((notice, index) => (
          <div
            key={notice.postUuid}
            className="grid grid-cols-[80px_minmax(320px,1fr)_140px_100px] items-center border-b border-border py-5 text-center text-sm"
          >
            <span className="text-muted">{firstNumber - index}</span>
            <Link
              href={`/community/notices/${notice.postUuid}`}
              className="px-4 text-left font-medium text-ink hover:text-primary"
            >
              {notice.title}
            </Link>
            <span className="text-muted">{formatDate(notice.publishedAt)}</span>
            <span className="text-muted">{notice.viewCount}</span>
          </div>
        ))}

        {notices.length === 0 && (
          <div className="border-b border-border py-16 text-center text-sm text-muted">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}
