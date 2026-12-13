"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import MyPostDetailPanel from "@/features/community/components/organisms/MyPostDetailPanel";
import MyPostList from "@/features/community/components/organisms/MyPostList";
import type { MyPost } from "@/features/community/types/my-post";

type MyPostsTemplateProps = {
  posts: MyPost[];
  /** 목록을 불러오지 못함 */
  loadFailed: boolean;
};

/** 마이페이지 게시글: 내가 쓴 글 목록 + 오른쪽 미리보기 패널 */
export default function MyPostsTemplate({ posts, loadFailed }: MyPostsTemplateProps) {
  const [selectedPost, setSelectedPost] = useState<MyPost | null>(null);

  // 패널의 Esc 처리(useEffect)가 매번 다시 등록되지 않도록 같은 함수를 유지합니다.
  const closeDetail = useCallback(() => setSelectedPost(null), []);

  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">
        게시글{" "}
        {!loadFailed && <span className="text-base font-medium text-muted">{posts.length}</span>}
      </h2>

      {loadFailed ? (
        <p className="mt-6 rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-muted">
          내가 쓴 글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      ) : posts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-10 text-center">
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
