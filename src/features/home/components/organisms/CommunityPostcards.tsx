import Image from "next/image";
import Link from "next/link";
import { CommentIcon, HeartIcon } from "@/features/community/components/atoms/CommunityIcons";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { isMediaCdnImage } from "@/features/temple/utils/media-cdn";
import { formatDate } from "@/shared/utils/format-date";
import styles from "./CommunityPostcards.module.css";

/** 엽서 꾸밈: 놓인 순서대로 기울기와 우표 색을 돌려 씁니다. (글 내용과는 상관없는 장식) */
const postcardLooks = [
  { tilt: "left", tone: "green" },
  { tilt: "right", tone: "sky" },
  { tilt: "slight", tone: "ochre" },
] as const;

type CommunityPostcardsProps = {
  /** 좋아요순 커뮤니티 글. null이면 불러오지 못한 것 */
  posts: CommunityPostSummary[] | null;
};

/** 우표에 인쇄할 분류 아이콘 (선 그림) */
function StampIcon({ tone }: { tone: "green" | "sky" | "ochre" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={styles.stampIcon}
    >
      {tone === "green" && (
        // 사찰음식: 김이 나는 밥그릇
        <>
          <path d="M4 12.5h16a8 8 0 0 1-16 0Z" />
          <path d="M9 20.2h6" />
          <path d="M9.5 9.5c-.9-1 .9-2-.1-3.2M12.5 9.5c-.9-1 .9-2-.1-3.2M15.5 9.5c-.9-1 .9-2-.1-3.2" />
        </>
      )}
      {tone === "sky" && (
        // 여행: 해가 뜬 산
        <>
          <circle cx="16.5" cy="7" r="2.2" />
          <path d="M2.5 19.5 9 10l3.6 5.2 2.4-3 6.5 7.3Z" />
          <path d="M7.4 12.4 9 14l1.4-1.6" />
        </>
      )}
      {tone === "ochre" && (
        // 체험: 연꽃
        <>
          <path d="M12 6.5c2 2 2.4 5.6 0 9-2.4-3.4-2-7 0-9Z" />
          <path d="M11.4 15.5C8.6 15.3 6 13 5.6 9.6c2.6.2 5 1.8 6 4.4" />
          <path d="M12.6 15.5c2.8-.2 5.4-2.5 5.8-5.9-2.6.2-5 1.8-6 4.4" />
          <path d="M4.5 18.5c2.2-1.3 4.8-1.9 7.5-1.9s5.3.6 7.5 1.9" />
        </>
      )}
    </svg>
  );
}

/** 소인: 원 안에 날짜(월.일)와 연도, 오른쪽으로 물결 줄 */
function Postmark({ year, date }: { year: string; date: string }) {
  return (
    <span aria-hidden="true" className={styles.postmark}>
      <svg viewBox="0 0 100 58" fill="none" stroke="currentColor">
        <circle cx="29" cy="29" r="25" strokeWidth="1.6" />
        <circle cx="29" cy="29" r="20.5" strokeWidth="0.7" />
        <text
          x="29"
          y="20"
          textAnchor="middle"
          fontSize="6"
          fill="currentColor"
          stroke="none"
          letterSpacing="1"
        >
          NIRVANA
        </text>
        <text
          x="29"
          y="32"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="currentColor"
          stroke="none"
        >
          {date}
        </text>
        <text
          x="29"
          y="42"
          textAnchor="middle"
          fontSize="5.5"
          fill="currentColor"
          stroke="none"
          letterSpacing="0.6"
        >
          {year}
        </text>
        {[14, 22, 30, 38, 46].map((y) => (
          <path
            key={y}
            d={`M57 ${y} q5 -3.2 10 0 t10 0 t10 0 t10 0`}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </span>
  );
}

/**
 * 홈 커뮤니티 '엽서 벽': 사진엽서처럼 왼쪽엔 글의 사진, 오른쪽엔 우표·소인과 글.
 * 엽서 전체가 글 상세 링크이고, 마우스를 올리면 반듯하게 펴지며 살짝 떠오릅니다.
 */
export function CommunityPostcards({ posts }: CommunityPostcardsProps) {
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
            <p className="font-section-description text-xs leading-6 break-keep text-muted sm:text-sm">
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

        {/* 엽서 벽: 좋아요가 많은 글 */}
        {posts && posts.length > 0 && (
          <ul aria-label="커뮤니티 인기 글" className={`${styles.wall} mt-6 sm:mt-12 lg:mt-14`}>
            {posts.map((post, index) => {
              const look = postcardLooks[index % postcardLooks.length];
              // 게시일(한국 시간) "2026.12.10" → 소인에는 연도와 "12.10"
              const [year, month, day] = formatDate(post.publishedAt).split(".");

              return (
                <li key={post.postUuid} className={styles.item} data-tilt={look.tilt}>
                  <span aria-hidden="true" className={styles.lift} />
                  <article className={styles.postcard}>
                    <span aria-hidden="true" className={styles.tape} />

                    {/* 왼쪽: 글의 대표 사진 (종이에 인쇄된 느낌). 없으면 빈 종이 */}
                    <div className={styles.photo}>
                      {post.thumbnailUrl && isMediaCdnImage(post.thumbnailUrl) ? (
                        <Image
                          src={post.thumbnailUrl}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center bg-subtle font-serif text-[10px] tracking-[0.2em] text-muted">
                          NIRVANA
                        </span>
                      )}
                    </div>

                    {/* 오른쪽: 우표 · 소인 · 글 */}
                    <div className={styles.content}>
                      <span className={styles.stampWrap}>
                        <span className={styles.stamp}>
                          <span className={styles.stampPrint} data-tone={look.tone}>
                            <small>대한민국</small>
                            <StampIcon tone={look.tone} />
                            <strong>{post.categoryName ?? "이야기"}</strong>
                          </span>
                        </span>
                      </span>
                      <Postmark year={year} date={`${month}.${day}`} />

                      <p aria-hidden="true" className={styles.printed}>
                        POST CARD
                      </p>
                      <h3 className="mt-[3.1rem] line-clamp-3 font-section-title text-base leading-6 break-keep text-primary sm:text-[1.0625rem]">
                        <Link
                          href={`/community/${encodeURIComponent(post.postUuid)}`}
                          className="outline-none after:absolute after:inset-0"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      {/* 목록 API에는 본문 요약이 없어서, 게시일과 댓글·좋아요 수를 적습니다. */}
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-5 text-ink-nav tabular-nums">
                        <time dateTime={post.publishedAt}>{`${year}.${month}.${day}`}</time>
                        <span className="inline-flex items-center gap-1">
                          <CommentIcon size={13} />
                          <span className="sr-only">댓글</span>
                          {post.commentCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <HeartIcon size={13} />
                          <span className="sr-only">좋아요</span>
                          {post.likeCount}
                        </span>
                      </p>

                      <p className={styles.from}>
                        <span className="text-[10px] text-muted">from.</span>
                        <span className="truncate text-xs font-medium text-ink-control">{post.authorName}</span>
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
