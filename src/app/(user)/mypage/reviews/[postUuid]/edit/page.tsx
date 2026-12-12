import type { Metadata } from "next";
import { getOwnedCommunityPost } from "@/dal/community-post";
import ReviewNotice from "@/features/review/components/molecules/ReviewNotice";
import { isReviewImageAllowed } from "@/features/review/api/review-api";
import ReviewWriteTemplate from "@/features/review/components/templates/ReviewWriteTemplate";
import type { ReviewEditTarget } from "@/features/review/types/review";
import { REVIEW_BOARD_CODE } from "@/features/review/utils/review-links";
import { ApiError } from "@/lib/api/server-api-client";

export const metadata: Metadata = {
  title: "후기 수정",
};

type ReviewEditPageProps = {
  params: Promise<{ postUuid: string }>;
};

type EditCheck = { kind: "ok"; editTarget: ReviewEditTarget } | { kind: keyof typeof NOTICES };

const MANAGE_LINK = { href: "/mypage/reviews", label: "후기 관리로" };

const NOTICES = {
  "not-found": {
    title: "후기를 찾을 수 없어요",
    description: "삭제되었거나 주소가 잘못된 후기예요.",
    link: MANAGE_LINK,
  },
  forbidden: {
    title: "이 후기는 수정할 수 없어요",
    description: "내가 쓴 후기만 수정할 수 있어요.",
    link: MANAGE_LINK,
  },
  login: {
    title: "로그인이 필요해요",
    description: "로그인한 뒤 내가 쓴 후기를 수정할 수 있어요.",
    link: { href: "/login", label: "로그인" },
  },
  error: {
    title: "후기를 불러오지 못했어요",
    description: "잠시 후 다시 시도해 주세요.",
    link: MANAGE_LINK,
  },
} as const;

/**
 * 내가 쓴 후기인지 서버에서 확인하고, 수정 화면에 넣을 제목·내용을 준비합니다.
 * 게시글 상세(GET /api/v1/posts/{postUuid})의 mine으로 확인하고, 최종 권한은 수정할 때 백엔드가 다시 확인합니다.
 */
async function loadEditTarget(postUuid: string): Promise<EditCheck> {
  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) {
      return { kind: owned.reason === "unauthenticated" ? "login" : owned.reason };
    }
    if (owned.post.boardCode !== REVIEW_BOARD_CODE) {
      return { kind: "not-found" };
    }
    return {
      kind: "ok",
      editTarget: {
        postUuid: owned.post.postUuid,
        initialValues: { title: owned.post.title, content: owned.post.content },
      },
    };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (후기 번호·서버 주소는 남기지 않음)
    console.error(
      "[review] 후기 수정 화면을 준비하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { kind: "error" };
  }
}

/** 마이페이지 후기 수정 (로그인, 내가 쓴 후기만) */
export default async function ReviewEditPage({ params }: ReviewEditPageProps) {
  const { postUuid } = await params;
  const [result, imageUploadEnabled] = await Promise.all([
    loadEditTarget(postUuid),
    isReviewImageAllowed(),
  ]);

  if (result.kind !== "ok") {
    return <ReviewNotice {...NOTICES[result.kind]} />;
  }

  return (
    <ReviewWriteTemplate
      mode="edit"
      editTarget={result.editTarget}
      imageUploadEnabled={imageUploadEnabled}
    />
  );
}
