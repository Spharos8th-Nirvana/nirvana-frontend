import PassportPaperTexture from "@/features/passport/components/molecules/PassportPaperTexture";
import PassportStampItem from "@/features/passport/components/molecules/PassportStampItem";
import type { PassportNoteItem } from "@/features/passport/types/passport";

type PassportNotePageProps = {
  englishName: string;
  title: string;
  hanja: string;
  description: string;
  collectedCount: number;
  items: PassportNoteItem[];
};

/**
 * 한지 노트의 한 쪽: 머리말 + 스탬프 칸.
 * 받은 스탬프는 그림과 받은 날짜, 받지 않은 곳은 회색 윤곽과 단서 한 줄입니다.
 * 칸이 많으면 이 쪽 안에서만 스크롤합니다.
 */
export default function PassportNotePage({
  englishName,
  title,
  hanja,
  description,
  collectedCount,
  items,
}: PassportNotePageProps) {
  const isMany = items.length > 4;
  const isSingle = items.length === 1;
  const imageSize = isMany ? 56 : isSingle ? 160 : 96;
  const gridColumns = isMany ? "grid-cols-4" : isSingle ? "grid-cols-1" : "grid-cols-2";
  // 한 쪽에 다 안 들어가면 아래를 흐리게 해서 더 있다는 걸 알려 줍니다.
  const hasMore = items.length > 12;

  return (
    <div className="relative flex h-full flex-col bg-passport-paper px-6 pt-8 pb-4 text-ink sm:px-8">
      {/* 한지 섬유 결 (지도 종이와 같은 종이) */}
      <PassportPaperTexture />

      <p className="relative text-[11px] tracking-[0.32em] text-muted">{englishName}</p>
      <h3 className="relative mt-2 flex items-baseline gap-3 font-(family-name:--font-passport-title) text-[28px] font-normal tracking-[0.06em]">
        {title}
        {hanja && <span className="text-base font-normal text-muted">{hanja}</span>}
      </h3>
      <div className="relative mt-3 flex items-center justify-between gap-3 border-b border-passport-rule pb-3 text-[13px] text-ink-control">
        <span className="min-w-0 truncate">{description}</span>
        <span className="shrink-0">
          모은 스탬프{" "}
          <strong className="font-passport-number text-lg font-semibold text-passport-stamp">
            {collectedCount}
          </strong>
        </span>
      </div>

      <ul
        tabIndex={hasMore ? 0 : undefined}
        aria-label={`${title} 스탬프 목록`}
        className={`relative mt-4 -mr-2 grid min-h-0 flex-1 [align-content:safe_center] gap-x-3 gap-y-4 overflow-y-auto overscroll-contain pr-2 pb-6 [scrollbar-color:var(--color-passport-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-passport-stamp ${gridColumns} ${
          hasMore ? "[mask-image:linear-gradient(to_bottom,#000_calc(100%-32px),transparent)]" : ""
        }`}
      >
        {items.map((item) => (
          <li
            key={item.templeUuid}
            className="flex flex-col items-center justify-start gap-1.5 text-center"
          >
            <PassportStampItem item={item} imageSize={imageSize} />
          </li>
        ))}
      </ul>
    </div>
  );
}
