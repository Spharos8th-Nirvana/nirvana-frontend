import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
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

/** 우표 카테고리 글자 길이 구분. 우표가 좁아 길수록 글자를 줄여 한 줄에 넣습니다. */
function getStampLabelLength(label: string) {
  if (label.length >= 7) return "longer";
  if (label.length >= 5) return "long";
  return undefined;
}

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
  const t = useTranslations("Home.community");

  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            COMMUNITY
          </p>

          <h2 className="mt-3 font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
            {t("title")}
          </h2>

          <div className="mt-3 flex items-end justify-between gap-4 sm:mt-4">
            <p className="font-section-description text-xs leading-6 break-keep text-muted sm:text-sm">
              {t("description1")}
              <br />
              {t("description2")}
            </p>

            <Link
              href="/community"
              className="shrink-0 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
            >
              {t("viewAll")}
            </Link>
          </div>
        </div>

        {/* 글을 못 불러왔거나 아직 없을 때 */}
        {(!posts || posts.length === 0) && (
          <p className="mt-8 rounded-3xl bg-white px-5 py-10 text-center text-sm text-muted sm:mt-10 lg:mt-12">
            {posts ? t("empty") : t("error")}
          </p>
        )}

        {/* 엽서 벽: 좋아요가 많은 글 */}
        {posts && posts.length > 0 && (
          <ul aria-label={t("listLabel")} className={`${styles.wall} mt-6 sm:mt-12 lg:mt-14`}>
            {posts.map((post, index) => {
              const look = postcardLooks[index % postcardLooks.length];
              // 게시일(한국 시간) "2026.12.10" → 소인에는 연도와 "12.10"
              const [year, month, day] = formatDate(post.publishedAt).split(".");
              const stampLabel = post.categoryName ?? t("storyFallback");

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
                          sizes="(max-width: 480px) 100vw, (max-width: 640px) 45vw, (max-width: 1024px) 22vw, 180px"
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
                            <small>{t("postageCountry")}</small>
                            <StampIcon tone={look.tone} />
                            <strong data-length={getStampLabelLength(stampLabel)}>
                              {stampLabel}
                            </strong>
                          </span>
                        </span>
                      </span>
                      <Postmark year={year} date={`${month}.${day}`} />

                      <p aria-hidden="true" className={styles.printed}>
                        POST CARD
                      </p>
                      {/* 제목·날짜: 우표 아래부터 from. 줄 위까지의 칸에서 세로 가운데.
                          제목 칸은 늘 두 줄 높이라, 한 줄 제목이어도 날짜 위치는 같습니다. */}
                      <div className="flex flex-1 flex-col justify-center pt-[3.35rem]">
                        <h3 className="line-clamp-2 min-h-[2.9em] font-section-title text-sm leading-[1.45] break-keep text-primary sm:text-[0.9375rem]">
                          <Link
                            href={`/community/${encodeURIComponent(post.postUuid)}`}
                            className="outline-none after:absolute after:inset-0"
                          >
                            {post.title}
                          </Link>
                        </h3>
                        {/* 게시일: 제목 오른쪽 아래 */}
                        <time
                          dateTime={post.publishedAt}
                          className="mt-1 self-end text-[11px] leading-4 text-muted tabular-nums"
                        >
                          {`${year}.${month}.${day}`}
                        </time>
                      </div>
                      {/* 작성자: 제목 길이와 상관없이 엽서마다 같은 높이(아래쪽)에 놓입니다. */}
                      <div className="pt-3">
                        <p className={styles.from}>
                          <span className="text-[10px] text-muted">from.</span>
                          <span className="truncate text-xs font-medium text-ink-control">
                            {post.authorName}
                          </span>
                        </p>
                      </div>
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
