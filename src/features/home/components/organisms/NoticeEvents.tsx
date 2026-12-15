import Image from "next/image";
import { imageHoverZoomClassName } from "@/shared/components/ui/image-hover";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CommunityPostSummary } from "@/features/community/types/community";
import { formatDate } from "@/shared/utils/format-date";

/**
 * 추천 이벤트: 운영자 사이트에 등록한 사찰 특별 체험 프로그램으로 연결합니다.
 * 제목·설명은 messages의 Home.news.eventItems.<key>
 * imagePosition: 휴대폰처럼 카드가 가로로 넓을 때도 사진의 주요 부분이 보이도록 맞춘 위치
 */
const events = [
  {
    key: "jeolro",
    category: "NIRVANA SPECIAL",
    programUuid: "00c25f41-21ed-44a2-a73c-fa235cd43480",
    image: "/images/home/events/jeolro-tea.jpg",
    imagePosition: "object-[70%_50%]",
  },
  {
    key: "christmas",
    category: "SPECIAL EVENT",
    programUuid: "13fb95db-d018-4379-8e42-4937b9c4c825",
    image: "/images/home/events/christmas-snow-temple.jpg",
    imagePosition: "object-[60%_55%]",
  },
] as const;

type NoticeEventsProps = {
  /** 최신 공지. null이면 불러오지 못한 것 */
  notices: CommunityPostSummary[] | null;
};

export function NoticeEvents({ notices }: NoticeEventsProps) {
  const t = useTranslations("Home.news");

  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-16 md:px-10 md:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl">
        {/* 섹션 제목 */}
        <div className="text-center">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-primary sm:text-xs sm:tracking-[0.25em]">
            NOTICE & EVENT
          </p>

          <h2 className="mt-3 font-section-title text-2xl font-normal text-primary sm:text-3xl md:text-4xl">
            {t("title")}
          </h2>

          <p className="font-section-description mt-3 text-xs leading-6 text-muted sm:mt-4 sm:text-sm">
            {t("description")}
          </p>
        </div>

        {/* 공지사항 및 이벤트 */}
        <div className="mt-8 grid grid-cols-1 gap-10 sm:mt-10 md:mt-12 md:grid-cols-2 md:gap-8">
          {/* 공지사항 */}
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-primary sm:text-xl">
                {t("notices")}
              </h3>

              <Link
                href="/community/notices"
                className="shrink-0 text-sm font-medium text-muted hover:text-sage-07"
              >
                {t("viewAll")}
              </Link>
            </div>

            <div className="border-t border-border">
              {!notices || notices.length === 0 ? (
                <p className="border-b border-border py-6 text-center text-xs text-muted sm:text-sm">
                  {notices ? t("noticesEmpty") : t("noticesError")}
                </p>
              ) : (
                notices.map((notice) => (
                  <Link
                    key={notice.postUuid}
                    href={`/community/notices/${encodeURIComponent(notice.postUuid)}`}
                    className="flex min-h-12 items-center justify-between gap-2 border-b border-border py-3 transition-colors hover:text-sage-07 sm:gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <span className="shrink-0 bg-sage-05 px-2 py-1 text-xs text-muted">
                        {t("noticeBadge")}
                      </span>

                      <span className="truncate text-xs text-primary sm:text-sm">
                        {notice.title}
                      </span>
                    </div>

                    <time
                      dateTime={notice.publishedAt}
                      className="shrink-0 text-[10px] text-muted/70 sm:text-xs"
                    >
                      {formatDate(notice.publishedAt)}
                    </time>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* 이벤트 배너 */}
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-primary sm:text-xl">
                {t("events")}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {events.map((event) => (
                <Link
                  key={event.key}
                  href={`/programs/${encodeURIComponent(event.programUuid)}`}
                  className="group relative min-w-0 overflow-hidden rounded-lg"
                >
                  <div className="relative h-52 sm:h-56 lg:h-64">
                    <Image
                      src={event.image}
                      alt={t(`eventItems.${event.key}.title`)}
                      fill
                      sizes="(min-width: 768px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className={`object-cover ${event.imagePosition} ${imageHoverZoomClassName}`}
                    />

                    {/* 눈 덮인 사진처럼 밝은 사진에서도 글자가 읽히도록 아래쪽을 조금 더 어둡게 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <p className="text-[9px] font-semibold tracking-wider text-[#E7B84B] sm:text-[10px]">
                        {event.category}
                      </p>

                      <h4 className="mt-2 font-serif text-base font-semibold break-keep text-white sm:text-lg">
                        {t(`eventItems.${event.key}.title`)}
                      </h4>

                      <p className="mt-2 text-[10px] leading-5 break-keep text-white/80 sm:text-xs">
                        {t(`eventItems.${event.key}.description`)}
                      </p>

                      <span className="mt-3 block text-right text-[10px] text-white sm:text-xs">
                        {t("more")}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
