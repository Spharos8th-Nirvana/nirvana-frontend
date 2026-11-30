import type { Metadata } from "next";
import { getMyCommunityPosts } from "@/features/community/api/my-posts-api";
import MyPostsTemplate from "@/features/community/components/templates/MyPostsTemplate";
import { sanitizeContentHtml } from "@/lib/sanitize-html";

export const metadata: Metadata = {
  title: "게시글",
};

/** 마이페이지 게시글: 내가 쓴 커뮤니티 글 (임시 데이터) */
export default async function MyPostsPage() {
  const posts = await getMyCommunityPosts();
  // 본문 HTML은 서버에서 정리(sanitize)한 뒤 화면에 넘깁니다. (커뮤니티 상세와 같은 규칙)
  const safePosts = posts.map((post) => ({ ...post, content: sanitizeContentHtml(post.content) }));

  return <MyPostsTemplate posts={safePosts} />;
}
