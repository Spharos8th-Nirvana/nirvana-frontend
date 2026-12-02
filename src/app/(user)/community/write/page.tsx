import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import PageHero from "@/shared/components/layout/PageHero";
import {
  COMMUNITY_BOARD_CODE,
  getBoards,
  getCategories,
  getLoadErrorMessage,
} from "@/features/community/api/community-api";
import CommunityWriteTemplate from "@/features/community/components/templates/CommunityWriteTemplate";
import type { CommunityBoard, CommunityCategory } from "@/features/community/types/community";

export const metadata: Metadata = {
  title: "커뮤니티 글쓰기",
};

/** 게시판 정보와 카테고리를 받습니다. 쓸 수 없으면 안내 문구를 돌려줍니다. */
async function loadWriteForm(): Promise<
  | { board: CommunityBoard; categories: CommunityCategory[] }
  | { message: string; needsLogin?: boolean }
> {
  try {
    const boards = await getBoards();
    const board = boards.find((item) => item.code === COMMUNITY_BOARD_CODE);

    if (!board) return { message: "게시판이 아직 준비되지 않았어요." };
    // canWrite는 요청한 사람 기준입니다. 로그인 연결 전에는 비회원이라 false로 옵니다.
    if (!board.canWrite) {
      return { message: "로그인한 회원만 글을 쓸 수 있어요.", needsLogin: true };
    }

    const categories = board.useCategory ? await getCategories(board.code) : [];
    return { board, categories };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소가 담길 수 있는 자세한 원인은 남기지 않음)
    console.error("[community] 글쓰기 화면을 준비하지 못했습니다.", String(error));
    return { message: getLoadErrorMessage(error) };
  }
}

export default async function CommunityWritePage() {
  // 요청이 올 때마다 그립니다. (글쓰기 권한은 보는 사람마다 다름, 빌드 때 미리 만들지 않음)
  await connection();
  const form = await loadWriteForm();

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="커뮤니티"
        description="너바나에서 다양한 경험과 이야기를 나눠보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-5xl px-6 py-16">
        {"message" in form ? (
          <div className="py-4 text-center">
            <p className="text-muted">{form.message}</p>
            <div className="mt-6 flex justify-center gap-6 text-sm">
              {form.needsLogin && (
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  로그인하기
                </Link>
              )}
              <Link href="/community" className="text-primary hover:underline">
                목록으로 돌아가기
              </Link>
            </div>
          </div>
        ) : (
          <CommunityWriteTemplate
            categories={form.categories}
            useCategory={form.board.useCategory}
            allowImage={form.board.allowImage}
          />
        )}
      </div>
    </main>
  );
}
