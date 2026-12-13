import type { Metadata } from "next";
import Link from "next/link";
import { getMyCommunityPosts } from "@/features/community/api/my-posts-api";
import MyPostsTemplate from "@/features/community/components/templates/MyPostsTemplate";
import type { MyPost } from "@/features/community/types/my-post";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "게시글",
};

/** 마이페이지 게시글: 내가 쓴 커뮤니티 글 (서버에서 불러옴, 로그인 필요) */
export default async function MyPostsPage() {
  if (!(await getAccessToken())) {
    return (
      <section>
        <h2 className="font-section-title text-2xl font-normal text-primary">게시글</h2>
        <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-muted">내가 쓴 글은 로그인한 뒤 볼 수 있어요.</p>
          <Link href="/login" className={`${primaryButtonClassName} mt-6`}>
            로그인
          </Link>
        </div>
      </section>
    );
  }

  let posts: MyPost[] = [];
  let loadFailed = false;
  try {
    posts = await getMyCommunityPosts();
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
    console.error(
      "[community] 내가 쓴 글 목록을 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    loadFailed = true;
  }

  return <MyPostsTemplate posts={posts} loadFailed={loadFailed} />;
}
