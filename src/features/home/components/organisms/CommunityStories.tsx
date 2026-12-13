import Image from "next/image";
import Link from "next/link";
import { CommentIcon, HeartIcon } from "@/features/community/components/atoms/CommunityIcons";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { isMediaCdnImage } from "@/features/temple/utils/media-cdn";
import { imageHoverZoomClassName } from "@/shared/components/ui/image-hover";
import { formatDate } from "@/shared/utils/format-date";

type CommunityStoriesProps = {
  /** 좋아요순 커뮤니티 글. null이면 불러오지 못한 것 */
  posts: CommunityPostSummary[] | null;
};

export function CommunityStories({ posts }: CommunityStoriesProps) {
  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            COMMUNITY
          </p>

          <h2 className="mt-3 font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
            사람들이 남긴 이야기
          </h2>

          <div className="mt-3 flex items-end justify-between gap-4 sm:mt-4">
            <p className="font-section-description text-xs leading-6 text-muted sm:text-sm">
              사찰음식, 아름다운 사찰, 체험 후기 등
              <br />
              커뮤니티에서 오간 깊은 이야기를 만나보세요.
            </p>

            <Link
              href="/community"
              className="shrink-0 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
            >
              모두 둘러보기 →
            </Link>
          </div>
        </div>

        {/* 글을 못 불러왔거나 아직 없을 때 */}
        {(!posts || posts.length === 0) && (
          <p className="mt-8 rounded-3xl bg-white px-5 py-10 text-center text-sm text-muted sm:mt-10 lg:mt-12">
            {posts ? "아직 남겨진 이야기가 없어요." : "이야기를 불러오지 못했어요. 잠시 후 다시 확인해 주세요."}
          </p>
        )}

        {/* 커뮤니티 카드: 좋아요가 많은 글 */}
        {posts && posts.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {posts.map((post) => (
            <article
              key={post.postUuid}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-transparent bg-white transition-[box-shadow,border-color] duration-200 ease-out hover:border-border hover:shadow-[0_14px_36px_rgba(23,45,34,0.10)] motion-reduce:transition-none group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-offset-2 group-has-[a:focus-visible]:outline-primary"
            >
              {/* 카드 전체 클릭 링크 */}
              <Link
                href={`/community/${encodeURIComponent(post.postUuid)}`}
                aria-label={`${post.title} 상세 페이지로 이동`}
                className="absolute inset-0 z-10"
              />

              {/* 이미지 영역 */}
              <div className="relative flex aspect-[3/2] shrink-0 items-center justify-center overflow-hidden bg-subtle">
                {post.thumbnailUrl && isMediaCdnImage(post.thumbnailUrl) ? (
                  <Image
                    src={post.thumbnailUrl}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className={`object-cover ${imageHoverZoomClassName}`}
                  />
                ) : (
                <span className="font-serif text-xs text-muted sm:text-sm">
                  COMMUNITY IMAGE
                </span>
                )}
              </div>

              {/* 게시글 정보 */}
              <div className="relative z-20 flex flex-1 flex-col p-5 pointer-events-none">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted sm:text-xs">
                    {post.categoryName && (
                      <span className="rounded-full bg-sage-05 px-2.5 py-1 text-primary">{post.categoryName}</span>
                    )}
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  </div>

                  <h3 className="mt-3 h-14 overflow-hidden font-serif text-base font-semibold leading-7 text-primary sm:mt-4 sm:text-lg">
                    {post.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between gap-3 text-xs leading-6 text-muted sm:text-sm">
                    <span className="truncate">{post.authorName}</span>
                    <span className="flex shrink-0 items-center gap-2.5 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CommentIcon size={14} />
                        <span className="sr-only">댓글</span>
                        {post.commentCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <HeartIcon size={14} />
                        <span className="sr-only">좋아요</span>
                        {post.likeCount}
                      </span>
                    </span>
                  </div>
                </div>

                {/* 더 보기 */}
                <div className="mt-auto flex justify-end pt-5">
                  <Link
                    href={`/community/${encodeURIComponent(post.postUuid)}`}
                    className="pointer-events-auto inline-flex items-center gap-2 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
                  >
                    더 보기
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
