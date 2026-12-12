import type { Metadata } from "next";
import { connection } from "next/server";
import { getOwnedCommunityPost, getOwnedPostMessage } from "@/dal/community-post";
import PageHero from "@/shared/components/layout/PageHero";
import { buildLoginHref } from "@/shared/utils/login-href";
import {
  COMMUNITY_BOARD_CODE,
  getBoards,
  getCategories,
  getLoadErrorMessage,
} from "@/features/community/api/community-api";
import CommunityGuardMessage, {
  type CommunityGuardAction,
} from "@/features/community/components/molecules/CommunityGuardMessage";
import CommunityWriteTemplate from "@/features/community/components/templates/CommunityWriteTemplate";
import type { CommunityPostEditTarget } from "@/features/community/hooks/useCommunityPostForm";
import type { CommunityBoard, CommunityCategory } from "@/features/community/types/community";

export const metadata: Metadata = {
  title: "커뮤니티 글 수정",
};

type CommunityPostEditPageProps = {
  params: Promise<{ postUuid: string }>;
};

/** 수정 화면을 열 수 없을 때 보일 안내 */
type EditGuard = {
  icon: "lock" | "info";
  title: string;
  description: string;
  actions: CommunityGuardAction[];
};

type EditForm =
  | { board: CommunityBoard; categories: CommunityCategory[]; editTarget: CommunityPostEditTarget }
  | { guard: EditGuard };

const LIST_ACTION: CommunityGuardAction = { href: "/community", label: "목록으로" };

/** 내가 쓴 커뮤니티 글인지 서버에서 확인하고, 수정 화면에 넣을 값을 준비합니다. */
async function loadEditForm(postUuid: string): Promise<EditForm> {
  try {
    const owned = await getOwnedCommunityPost(postUuid);
    if (!owned.ok) {
      if (owned.reason === "unauthenticated") {
        return {
          guard: {
            icon: "lock",
            title: "로그인이 필요해요",
            description: "로그인한 뒤 내가 쓴 글을 수정할 수 있어요.",
            actions: [
              LIST_ACTION,
              {
                href: buildLoginHref(`/community/${postUuid}/edit`),
                label: "로그인하기",
                primary: true,
              },
            ],
          },
        };
      }
      if (owned.reason === "forbidden") {
        return {
          guard: {
            icon: "lock",
            title: "이 글은 수정할 수 없어요",
            description: getOwnedPostMessage(owned.reason),
            actions: [
              LIST_ACTION,
              { href: `/community/${postUuid}`, label: "글 보러 가기", primary: true },
            ],
          },
        };
      }
      return {
        guard: {
          icon: "info",
          title: "게시글을 찾을 수 없어요",
          description: "삭제되었거나 주소가 잘못된 글이에요.",
          actions: [{ ...LIST_ACTION, primary: true }],
        },
      };
    }

    const { post } = owned;
    if (post.boardCode !== COMMUNITY_BOARD_CODE) {
      return {
        guard: {
          icon: "info",
          title: "여기서 수정할 수 없는 글이에요",
          description: "커뮤니티 글만 여기서 수정할 수 있어요.",
          actions: [{ ...LIST_ACTION, primary: true }],
        },
      };
    }

    const boards = await getBoards();
    const board = boards.find((item) => item.code === COMMUNITY_BOARD_CODE);
    if (!board) {
      return {
        guard: {
          icon: "info",
          title: "수정 화면을 열 수 없어요",
          description: "게시판이 아직 준비되지 않았어요.",
          actions: [{ ...LIST_ACTION, primary: true }],
        },
      };
    }

    const categories = board.useCategory ? await getCategories(board.code) : [];
    return {
      board,
      categories,
      editTarget: {
        postUuid: post.postUuid,
        // 상세 응답에 상태가 없어, 공개 시각이 없으면 임시저장 글로 봅니다.
        status: post.publishedAt ? "PUBLISHED" : "DRAFT",
        initialValues: {
          categoryUuid: post.categoryUuid ?? "",
          title: post.title,
          content: post.content,
        },
      },
    };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 글 수정 화면을 준비하지 못했습니다.", String(error));
    return {
      guard: {
        icon: "info",
        title: "수정 화면을 열 수 없어요",
        description: getLoadErrorMessage(error),
        actions: [{ ...LIST_ACTION, primary: true }],
      },
    };
  }
}

export default async function CommunityPostEditPage({ params }: CommunityPostEditPageProps) {
  // 요청이 올 때마다 그립니다. (보는 사람마다 수정 권한이 다름)
  await connection();
  const { postUuid } = await params;
  const form = await loadEditForm(postUuid);

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-5xl px-6 py-16">
        {"guard" in form ? (
          <CommunityGuardMessage {...form.guard} />
        ) : (
          <CommunityWriteTemplate
            categories={form.categories}
            useCategory={form.board.useCategory}
            editTarget={form.editTarget}
          />
        )}
      </div>
    </main>
  );
}
