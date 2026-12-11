import Link from "next/link";
import type { TempleSummaryResponse } from "@/features/temple/types/temple";
import { isImageUrl } from "@/features/temple/utils/temple-images";

type RecommendedTemplesProps = {
  temples: TempleSummaryResponse[];
};

export function RecommendedTemples({ temples }: RecommendedTemplesProps) {
  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            TEMPLE
          </p>

          <div className="mt-3 flex items-end justify-between text-left">
            <h2 className="font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
              추천 사찰
            </h2>
          </div>

          <div className="mt-3 flex items-end justify-between gap-4 sm:mt-4">
            <p className="font-section-description text-xs leading-6 text-muted sm:text-sm">
              한국의 아름다운 사찰을 만나보세요.
              <br />각 사찰이 이야기를 가진 특별한 체험을 확인하세요.
            </p>

            <Link
              href="/temples"
              className="shrink-0 text-sm font-medium text-primary transition-all duration-200 hover:font-bold sm:text-base"
            >
              모두 둘러보기 →
            </Link>
          </div>
        </div>

        {/* 사찰 카드 */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {temples.map((temple) => (
            <article
              key={temple.templeUuid}
              className="group relative overflow-hidden border border-border bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <Link
                href={`/temples/${temple.templeUuid}`}
                aria-label={`${temple.name} 상세 페이지로 이동`}
                className="absolute inset-0 z-10"
              />
              {/* 이미지 자리: 대표 사진이 없으면 사찰 이름 표시 */}
              {isImageUrl(temple.thumbnailUrl) ? (
                <div
                  role="img"
                  aria-label={`${temple.name} 대표 사진`}
                  className="h-44 bg-subtle bg-cover bg-center sm:h-48 lg:h-52"
                  style={{ backgroundImage: `url("${temple.thumbnailUrl}")` }}
                />
              ) : (
                <div className="flex h-44 items-center justify-center bg-subtle sm:h-48 lg:h-52">
                  <span className="font-serif text-base text-muted sm:text-lg">
                    {temple.name} 이미지
                  </span>
                </div>
              )}

              {/* 사찰 정보 */}
              <div className="p-4 sm:p-5">
                <h3 className="font-serif text-lg font-semibold text-primary sm:text-xl">
                  {temple.name}
                </h3>

                <p className="mt-2 min-h-12 text-xs leading-6 text-muted sm:text-sm">
                  {temple.address}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
