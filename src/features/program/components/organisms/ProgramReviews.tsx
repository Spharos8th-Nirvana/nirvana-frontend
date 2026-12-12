"use client";

import Link from "next/link";
import { useState } from "react";
import DetailSection from "@/features/program/components/molecules/DetailSection";
import { formatDate } from "@/shared/utils/format-date";

/** 프로그램 상세 후기 카드 하나 (후기 목록 API 값을 페이지에서 바꿔 넘깁니다) */
export type ProgramReviewItem = {
  id: string;
  title: string;
  authorName: string;
  /** https 대표 사진 주소. 없으면 null */
  thumbnailUrl: string | null;
  /** 공개 시각 (UTC + Z) */
  publishedAt: string;
  /** 후기 상세 주소 */
  href: string;
};

type ProgramReviewsProps = {
  reviews: ProgramReviewItem[];
  /** 전체 후기 수 (화면에는 앞의 일부만 받아 옴) */
  totalCount: number;
  /** 후기를 불러오지 못했을 때 true */
  loadFailed?: boolean;
  /** 처음 보이게 할 후기 (후기 상세에서 돌아왔을 때). 목록에 없으면 처음부터 */
  initialReviewId?: string;
};

const visibleCount = 2;

export default function ProgramReviews({
  reviews,
  totalCount,
  loadFailed,
  initialReviewId,
}: ProgramReviewsProps) {
  const maxIndex = Math.max(0, reviews.length - visibleCount);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const index = reviews.findIndex((review) => review.id === initialReviewId);
    return index < 0 ? 0 : Math.min(index, maxIndex);
  });
  const visibleReviews = reviews.slice(currentIndex, currentIndex + visibleCount);

  return (
    <DetailSection
      id="reviews"
      eyebrow="후기"
      title="참여자 후기"
      titleAddon={
        // 후기 개수 말풍선: 제목 글자 높이(28px)에 맞추고, 꼬리는 제목 쪽(왼쪽 가운데)을 가리킵니다.
        <span className="relative ml-1 inline-flex h-7 min-w-8 items-center justify-center rounded-lg bg-primary px-2 text-sm font-bold leading-none text-white before:absolute before:-left-1 before:top-1/2 before:h-2.5 before:w-2.5 before:-translate-y-1/2 before:rotate-45 before:rounded-[2px] before:bg-primary">
          <span className="relative z-10">{totalCount}</span>
          <span className="sr-only">개의 후기</span>
        </span>
      }
      description="프로그램에 참여한 이용자들의 솔직한 이야기를 확인해 보세요."
    >
      {reviews.length === 0 ? (
        <div className="flex min-h-36 items-center justify-center border border-ink/40 bg-white px-6 py-8 text-sm text-muted">
          {loadFailed
            ? "후기를 불러오지 못했어요. 잠시 후 다시 확인해 주세요."
            : "아직 작성된 후기가 없습니다."}
        </div>
      ) : (
        <>
          {/* 후기마다 테두리 상자로 구분 (와이어프레임 상자 모양) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="relative flex min-h-[220px] flex-col border border-ink/40 bg-white"
              >
                {review.thumbnailUrl && (
                  <div
                    role="img"
                    aria-label={`${review.title} 대표 사진`}
                    className="h-36 w-full bg-subtle bg-cover bg-center"
                    style={{ backgroundImage: `url("${review.thumbnailUrl}")` }}
                  />
                )}
                <div className="flex flex-1 flex-col px-5 py-5">
                  <h3 className="line-clamp-2 font-bold leading-6 text-ink">
                    {/* 카드 전체를 누르면 후기 상세로 이동 */}
                    <Link
                      href={review.href}
                      className="after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      {review.title}
                    </Link>
                  </h3>
                  <hr className="my-4 border-ink/30" />
                  <p className="mt-auto flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-ink">{review.authorName}</span>
                    {/* 공개일 (한국 시간 YYYY.MM.DD), 오른쪽 정렬 */}
                    <time dateTime={review.publishedAt} className="text-muted">
                      {formatDate(review.publishedAt)}
                    </time>
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* 이전·다음 버튼과 페이지 표시 */}
          {maxIndex > 0 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
                  disabled={currentIndex === 0}
                  aria-label="이전 후기"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((index) => Math.min(maxIndex, index + 1))}
                  disabled={currentIndex >= maxIndex}
                  aria-label="다음 후기"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-30"
                >
                  →
                </button>
              </div>

              <div className="flex items-center gap-2">
                {Array.from({ length: maxIndex + 1 }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    aria-label={`${index + 1}번째 후기 페이지`}
                    aria-current={currentIndex === index ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-all ${
                      currentIndex === index ? "w-5 bg-primary" : "w-1.5 bg-sage-04"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </DetailSection>
  );
}
