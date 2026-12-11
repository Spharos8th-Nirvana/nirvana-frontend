"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import SelectField from "@/shared/components/ui/SelectField";
import { formatDate } from "@/shared/utils/format-date";

/** 사찰 상세 후기 하나 (후기 목록 API 값을 페이지에서 바꿔 넘깁니다) */
export type TempleReviewItem = {
  id: string;
  title: string;
  authorName: string;
  /** 후기를 쓴 체험 프로그램 이름. 이 사찰 프로그램 목록에서 찾지 못하면 "체험 프로그램" */
  programName: string;
  /** https 대표 사진 주소. 없으면 null */
  thumbnailUrl: string | null;
  /** 공개 시각 (UTC + Z) */
  publishedAt: string;
  /** 후기 상세 주소 */
  href: string;
};

type TempleReviewsProps = {
  reviews: TempleReviewItem[];
  /** 후기를 불러오지 못했을 때 true */
  loadFailed?: boolean;
};

const ALL_PROGRAMS = "전체";

export default function TempleReviews({ reviews, loadFailed }: TempleReviewsProps) {
  const [selectedProgram, setSelectedProgram] = useState(ALL_PROGRAMS);
  // 날짜 입력값 (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState("");

  const programNames = [ALL_PROGRAMS, ...new Set(reviews.map((review) => review.programName))];

  const filteredReviews = useMemo(() => {
    // 공개일은 한국 시간 "YYYY.MM.DD"로 비교합니다.
    const selectedDay = selectedDate.replaceAll("-", ".");
    return reviews.filter((review) => {
      const programMatches =
        selectedProgram === ALL_PROGRAMS || review.programName === selectedProgram;
      const dateMatches = !selectedDay || formatDate(review.publishedAt) === selectedDay;
      return programMatches && dateMatches;
    });
  }, [reviews, selectedProgram, selectedDate]);

  return (
    <section>
      <h2 className="mb-8 text-2xl font-section-title font-normal text-primary">체험 리뷰</h2>

      {/* 리뷰 필터 */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="review-program" className="mb-2 block text-sm font-semibold text-primary">
            체험 프로그램
          </label>
          <SelectField
            id="review-program"
            value={selectedProgram}
            onChange={(e) => setSelectedProgram(e.target.value)}
            wrapperClassName="w-full"
          >
            {programNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </SelectField>
        </div>

        <div>
          <label htmlFor="review-date" className="mb-2 block text-sm font-semibold text-primary">
            작성 날짜
          </label>
          <input
            id="review-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full rounded-sm border border-border bg-white px-4 py-3 text-sm text-ink outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* 리뷰 목록 */}
      <div className="space-y-5">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
            <article
              key={review.id}
              className="relative flex flex-col-reverse overflow-hidden border border-border bg-white sm:flex-row"
            >
              <div className="flex-1 p-5 md:p-7">
                <span className="text-xs font-semibold text-primary">{review.programName}</span>

                <h3 className="mt-2 text-lg font-bold text-primary">
                  {/* 카드 전체를 누르면 후기 상세로 이동 */}
                  <Link
                    href={review.href}
                    className="after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {review.title}
                  </Link>
                </h3>

                <p className="mt-2 text-xs text-muted">
                  {review.authorName} ·{" "}
                  <time dateTime={review.publishedAt}>{formatDate(review.publishedAt)}</time>
                </p>
              </div>

              <div className="h-48 w-full shrink-0 bg-white sm:h-auto sm:w-48 md:w-64">
                {review.thumbnailUrl ? (
                  <div
                    role="img"
                    aria-label={`${review.title} 대표 사진`}
                    className="h-full min-h-48 w-full bg-cover bg-center"
                    style={{ backgroundImage: `url("${review.thumbnailUrl}")` }}
                  />
                ) : (
                  <div className="flex h-full min-h-48 items-center justify-center text-sm text-muted">
                    이미지 없음
                  </div>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-sm border border-dashed border-border px-5 py-16 text-center">
            <p className="text-primary">
              {loadFailed
                ? "리뷰를 불러오지 못했어요. 잠시 후 다시 확인해 주세요."
                : reviews.length === 0
                  ? "아직 작성된 리뷰가 없습니다."
                  : "해당 조건의 리뷰가 없습니다."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
