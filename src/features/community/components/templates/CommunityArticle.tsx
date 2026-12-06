import Link from "next/link";
import type { ReactNode } from "react";
import { sanitizeContentHtml } from "@/lib/sanitize-html";

type CommunityArticleProps = {
  listHref: string;
  category: string;
  title: string;
  author: string;
  date: string;
  views: number;
  content: string;
  preserveLineBreaks?: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
};

export default function CommunityArticle({
  listHref,
  category,
  title,
  author,
  date,
  views,
  content,
  preserveLineBreaks = false,
  headerAction,
  children,
}: CommunityArticleProps) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <article data-post-article className="rounded-3xl bg-white px-6 py-6 sm:px-10 sm:py-8">
        <div className="-mx-2 flex items-center justify-between gap-4 border-b border-border/60 pb-4">
          <Link
            href={listHref}
            aria-label="목록으로"
            className="flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-subtle hover:text-primary"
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
              <li aria-hidden="true">›</li>
              <li>
                <Link
                  href={listHref}
                  aria-current="page"
                  className="font-medium text-ink transition-colors hover:text-primary"
                >
                  {category}
                </Link>
              </li>
            </ol>
          </nav>
        </div>

        <header className="border-b border-border/60 pt-7 pb-6">
          <span className="inline-block rounded-full bg-action px-3 py-1 text-xs font-medium text-primary">
            {category}
          </span>
          <h1 className="mt-4 text-2xl leading-snug font-bold text-ink break-keep sm:text-3xl">
            {title}
          </h1>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
              <span className="font-medium text-ink">{author}</span>
              <span aria-hidden="true">·</span>
              <span>{date}</span>
              <span aria-hidden="true">·</span>
              <span>조회수 {views}</span>
            </div>
            {headerAction}
          </div>
        </header>

        <div
          className={`min-h-60 pt-8 leading-8 text-ink [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-6 [&_li]:list-disc [&_p]:mb-4 ${preserveLineBreaks ? "whitespace-pre-line" : ""}`}
          dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(content) }}
        />

        {children}
      </article>
    </div>
  );
}
