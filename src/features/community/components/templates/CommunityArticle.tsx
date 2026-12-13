import Link from "next/link";
import type { ReactNode } from "react";
import { sanitizeContentHtml } from "@/lib/sanitize-html";
import { buttonClassName } from "@/shared/components/ui/Button";

type CommunityArticleProps = {
  /** 뒤로 가기 화살표와 위치 표시의 분류가 가는 목록 주소 */
  listHref: string;
  /** 분류 이름 (공지는 "공지사항"). 없으면 분류 표시를 뺍니다. */
  category: string | null;
  title: string;
  authorName: string;
  /** 화면에 보일 날짜 글자 */
  dateText: string;
  viewCount: number;
  /** 본문 HTML. 여기서 sanitizeContentHtml로 정리합니다. */
  contentHtml: string;
  /** 글 정보 줄 오른쪽 (작성자에게 보이는 수정·삭제 등). 없으면 비웁니다. */
  actions?: ReactNode;
  /** 본문 아래 (좋아요·글 이동·댓글 등) */
  children: ReactNode;
};

/** 커뮤니티 글 상세와 공지 상세가 함께 쓰는 글 틀 */
export default function CommunityArticle({
  listHref,
  category,
  title,
  authorName,
  dateText,
  viewCount,
  contentHtml,
  actions,
  children,
}: CommunityArticleProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 sm:py-16 md:px-10">
      <article className="rounded-3xl bg-white px-5 py-6 sm:px-10 sm:py-8">
        <div className="-mx-2 flex items-center justify-between gap-4 border-b border-border/60 pb-4">
          <Link
            href={listHref}
            aria-label="목록으로"
            className={buttonClassName({ variant: "ghost", size: "icon" })}
          >
            <svg
              aria-hidden="true"
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </Link>

          <nav aria-label="현재 위치">
            <ol className="flex items-center gap-1.5 text-xs text-muted">
              <li>
                <Link href="/community" className="transition-colors hover:text-primary">
                  커뮤니티 홈
                </Link>
              </li>
              {category && (
                <>
                  <li aria-hidden="true">›</li>
                  <li>
                    <Link
                      href={listHref}
                      className="font-medium text-ink transition-colors hover:text-primary"
                    >
                      {category}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>
        </div>

        <header className="border-b border-border/60 pt-7 pb-6">
          {category && (
            <span className="inline-block rounded-full bg-action px-3 py-1 text-xs font-medium text-primary">
              {category}
            </span>
          )}
          <h1 className="mt-4 text-2xl leading-snug font-bold break-keep text-ink sm:text-3xl">
            {title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
            <span className="font-medium wrap-anywhere text-ink">{authorName}</span>
            <span aria-hidden="true">·</span>
            <span>{dateText}</span>
            <span aria-hidden="true">·</span>
            <span>조회수 {viewCount}</span>
            {actions && <div className="ml-auto flex items-center gap-1">{actions}</div>}
          </div>
        </header>

        <div
          className="min-h-60 pt-8 leading-8 text-ink [&_a]:text-primary [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-sage-03 [&_blockquote]:pl-4 [&_blockquote]:text-muted [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_li]:ml-6 [&_li]:list-disc [&_p]:mb-4"
          dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(contentHtml) }}
        />

        {children}
      </article>
    </div>
  );
}
