"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import MyPostDetailPanel from "@/features/community/components/organisms/MyPostDetailPanel";
import MyPostList from "@/features/community/components/organisms/MyPostList";
import type { MyPost } from "@/features/community/types/my-post";

type MyPostsTemplateProps = {
  posts: MyPost[];
};

/** 마이페이지 게시글: 내가 쓴 글 목록 + 오른쪽 미리보기 패널 */
export default function MyPostsTemplate({ posts }: MyPostsTemplateProps) {
  const [selectedPost, setSelectedPost] = useState<MyPost | null>(null);

  // 패널의 Esc 처리(useEffect)가 매번 다시 등록되지 않도록 같은 함수를 유지합니다.
  const closeDetail = useCallback(() => setSelectedPost(null), []);

  return (
    <section>
      <h2 className="text-xl font-bold text-ink">
        게시글 <span className="text-base font-medium text-muted">{posts.length}</span>
      </h2>

      {posts.length === 0 ? (
        <div className="mt-6 rounded-default border border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm text-muted">아직 쓴 글이 없어요.</p>
          <Link
            href="/community"
            className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4"
          >
            커뮤니티 둘러보기
          </Link>
        </div>
      ) : (
        <MyPostList posts={posts} onSelect={setSelectedPost} />
      )}

      {selectedPost && <MyPostDetailPanel post={selectedPost} onClose={closeDetail} />}
    </section>
  );
}
