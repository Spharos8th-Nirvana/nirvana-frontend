import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { formatDate } from "@/shared/utils/format-date";
import { ApiError } from "@/lib/api/server-api-client";
import {
  getLoadErrorMessage,
  getPost,
  getPosts,
  NOTICE_BOARD_CODE,
} from "@/features/community/api/community-api";
import CommunityNavigation, {
  COMMUNITY_MENU_HASH,
} from "@/features/community/components/molecules/CommunityNavigation";
import CommunityArticle from "@/features/community/components/templates/CommunityArticle";
import { findAdjacentPosts } from "@/features/community/utils/adjacent-posts";
import type { CommunityPostSummary } from "@/features/community/types/community";

type NoticeDetailPageProps = {
  params: Promise<{ postUuid: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
};

/** 이전·다음 공지를 찾을 때 받는 최신 공지 수 (API 최대값) */
const NEIGHBOR_NOTICE_COUNT = 100;

/** 공지를 어디서 열었는지에 따라 돌아갈 목록과 밑줄 칠 메뉴 */
type NoticeOrigin = {
  listHref: string;
  activePage: "community" | "notices";
  /** 다음 글·이전 글 주소 끝에 붙여 출발지를 이어 갑니다. */
  detailQuery: string;
};

function getNoticeOrigin(from: string | string[] | undefined): NoticeOrigin {
  // 커뮤니티 목록 위 공지에서 열었으면 커뮤니티 목록으로 돌아갑니다.
  if (from === "community") {
    return {
      listHref: `/community${COMMUNITY_MENU_HASH}`,
      activePage: "community",
      detailQuery: "?from=community",
    };
  }
  return {
    listHref: `/community/notices${COMMUNITY_MENU_HASH}`,
    activePage: "notices",
    detailQuery: "",
  };
}

/** 공지 사진 + 커뮤니티 메뉴 줄 */
function NoticeHero({ activePage }: { activePage: NoticeOrigin["activePage"] }) {
  return (
    <>
      <PageHero
        editorialTypography
        title="공지사항"
        description="너바나의 새로운 소식과 중요한 안내를 확인하세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />
      <CommunityNavigation activePage={activePage} />
    </>
  );
}

/** 공지를 보여 줄 수 없을 때 (없는 글, 삭제·숨김 글, 서버 오류) */
function NoticeMessage({ message, origin }: { message: string; origin: NoticeOrigin }) {
  return (
    <main className="min-h-screen bg-background">
      <NoticeHero activePage={origin.activePage} />
      <div className="mx-auto max-w-5xl px-6 py-20 text-center">
        <p className="text-muted">{message}</p>
        <Link href={origin.listHref} className="mt-6 inline-block text-primary hover:underline">
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

/** 다음 글·이전 글 한 줄. 갈 글이 없으면 안내 문구 */
function NeighborRow({
  label,
  notice,
  detailQuery,
}: {
  label: string;
  notice?: CommunityPostSummary;
  detailQuery: string;
}) {
  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 py-4 text-sm">
      <span className="text-muted">{label}</span>
      {notice ? (
        <Link
          href={`/community/notices/${notice.postUuid}${detailQuery}`}
          className="truncate text-ink transition-colors hover:text-primary"
        >
          {notice.title}
        </Link>
      ) : (
        <span className="text-muted">{label}이 없습니다.</span>
      )}
    </li>
  );
}

export default async function NoticeDetailPage({ params, searchParams }: NoticeDetailPageProps) {
  const { postUuid } = await params;
  const origin = getNoticeOrigin((await searchParams).from);
  const [postResult, listResult] = await Promise.allSettled([
    getPost(postUuid),
    // 이전·다음 공지 API가 없어 최신 공지 목록에서 찾습니다.
    getPosts(NOTICE_BOARD_CODE, { sortBy: "LATEST", page: 0, size: NEIGHBOR_NOTICE_COUNT }),
  ]);

  if (postResult.status === "rejected") {
    const error = postResult.reason;
    // 400: 주소의 글 번호 모양이 틀림, 404: 없는 글
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return <NoticeMessage origin={origin} message="공지사항을 찾을 수 없습니다." />;
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 공지를 불러오지 못했습니다.", String(error));
    return <NoticeMessage origin={origin} message={getLoadErrorMessage(error)} />;
  }

  const notice = postResult.value;
  if (!notice.viewable) {
    return <NoticeMessage origin={origin} message="삭제되었거나 볼 수 없는 공지사항입니다." />;
  }
  // 다른 게시판 글은 공지 주소로 보여 주지 않습니다.
  if (notice.boardCode !== NOTICE_BOARD_CODE) {
    return <NoticeMessage origin={origin} message="공지사항을 찾을 수 없습니다." />;
  }

  // 목록은 최신순이라 앞쪽(newer)이 다음 글, 뒤쪽(older)이 이전 글입니다.
  const { newer: nextNotice, older: previousNotice } = findAdjacentPosts(
    listResult.status === "fulfilled" ? listResult.value.content : [],
    notice.postUuid,
  );

  return (
    <main className="min-h-screen bg-background">
      <NoticeHero activePage={origin.activePage} />

      <CommunityArticle
        listHref={origin.listHref}
        category="공지사항"
        title={notice.title}
        authorName={notice.authorName}
        dateText={formatDate(notice.publishedAt ?? notice.createdAt)}
        viewCount={notice.viewCount}
        contentHtml={notice.content}
      >
        <nav aria-label="공지사항 글 이동" className="mt-4">
          <ul className="divide-y divide-border/60 border-y border-border/60">
            <NeighborRow label="다음 글" notice={nextNotice} detailQuery={origin.detailQuery} />
            <NeighborRow label="이전 글" notice={previousNotice} detailQuery={origin.detailQuery} />
          </ul>
        </nav>

        <div className="mt-6 flex justify-end">
          <Link
            href={origin.listHref}
            className="rounded-full bg-subtle px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-sage-05 hover:text-primary"
          >
            목록으로
          </Link>
        </div>
      </CommunityArticle>
    </main>
  );
}
