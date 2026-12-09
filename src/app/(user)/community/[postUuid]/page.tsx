import Link from "next/link";
import PageHero from "@/shared/components/layout/PageHero";
import { formatDateTime } from "@/shared/utils/format-date";
import { ApiError } from "@/lib/api/server-api-client";
import {
  COMMUNITY_BOARD_CODE,
  getComments,
  getLoadErrorMessage,
  getPost,
  getPosts,
} from "@/features/community/api/community-api";
import CommunityNavigation, {
  COMMUNITY_MENU_HASH,
} from "@/features/community/components/molecules/CommunityNavigation";
import DeletePostButton from "@/features/community/components/molecules/DeletePostButton";
import CommunityPostEngagement from "@/features/community/components/organisms/CommunityPostEngagement";
import CommunityArticle from "@/features/community/components/templates/CommunityArticle";
import { findAdjacentPosts } from "@/features/community/utils/adjacent-posts";
import { buildCommunityListHref } from "@/features/community/utils/community-list-query";

/** 윗글·아랫글을 찾을 때 받는 최신 글 수 (API 최대값) */
const NEIGHBOR_POST_COUNT = 100;

type CommunityPostDetailPageProps = {
  params: Promise<{ postUuid: string }>;
};

/** 작성자 메뉴 버튼 모양 */
const ownerActionClassName =
  "rounded-full px-3 py-1 text-sm font-medium transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** 글을 보여 줄 수 없을 때 (없는 글, 삭제·숨김 글, 서버 오류) */
function PostMessage({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />
      <CommunityNavigation activePage="community" />
      <div className="mx-auto max-w-5xl px-6 py-20 text-center">
        <p className="text-muted">{message}</p>
        <Link
          href={`/community${COMMUNITY_MENU_HASH}`}
          className="mt-6 inline-block text-primary hover:underline"
        >
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

export default async function CommunityPostDetailPage({ params }: CommunityPostDetailPageProps) {
  const { postUuid } = await params;
  const [postResult, commentsResult, listResult] = await Promise.allSettled([
    getPost(postUuid),
    getComments(postUuid),
    // 윗글·아랫글: 이전·다음 글 API가 없어 최신 글 목록에서 찾습니다.
    getPosts(COMMUNITY_BOARD_CODE, { sortBy: "LATEST", page: 0, size: NEIGHBOR_POST_COUNT }),
  ]);

  if (postResult.status === "rejected") {
    const error = postResult.reason;
    // 400: 주소의 글 번호 모양이 틀림, 404: 없는 글이거나 남의 임시저장 글
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return <PostMessage message="게시글을 찾을 수 없습니다." />;
    }
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 게시글을 불러오지 못했습니다.", String(error));
    return <PostMessage message={getLoadErrorMessage(error)} />;
  }

  const post = postResult.value;
  if (!post.viewable) {
    return <PostMessage message="삭제되었거나 볼 수 없는 게시글입니다." />;
  }

  const comments = commentsResult.status === "fulfilled" ? commentsResult.value.content : [];
  if (commentsResult.status === "rejected") {
    console.error("[community] 댓글을 불러오지 못했습니다.", String(commentsResult.reason));
  }

  // 목록 버튼·위치 표시는 이 글의 분류 목록으로
  const listHref = `${buildCommunityListHref({
    category: post.categoryUuid,
    keyword: "",
    sort: "latest",
    page: 1,
  })}${COMMUNITY_MENU_HASH}`;
  const { newer, older } = findAdjacentPosts(
    listResult.status === "fulfilled" ? listResult.value.content : [],
    post.postUuid,
  );

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        editorialTypography
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />
      <CommunityNavigation activePage="community" />

      <CommunityArticle
        listHref={listHref}
        category={post.categoryName}
        title={post.title}
        authorName={post.authorName}
        dateText={formatDateTime(post.publishedAt ?? post.createdAt)}
        viewCount={post.viewCount}
        contentHtml={post.content}
        actions={
          // 화면 표시용 조건입니다. 수정 화면과 삭제 요청에서 서버가 로그인·작성자를 다시 확인합니다.
          post.mine ? (
            <>
              <Link
                href={`/community/${post.postUuid}/edit`}
                className={`${ownerActionClassName} text-ink-control`}
              >
                수정
              </Link>
              <DeletePostButton
                postUuid={post.postUuid}
                className={`${ownerActionClassName} text-error`}
              />
            </>
          ) : undefined
        }
      >
        <CommunityPostEngagement
          postUuid={post.postUuid}
          initialLikeCount={post.likeCount}
          initialLiked={post.likedByMe}
          commentCount={post.commentCount}
          initialComments={comments}
          commentsErrorMessage={
            commentsResult.status === "rejected" ? "댓글을 불러오지 못했어요." : null
          }
          listHref={listHref}
          newerHref={newer ? `/community/${newer.postUuid}` : null}
          olderHref={older ? `/community/${older.postUuid}` : null}
        />
      </CommunityArticle>
    </main>
  );
}
