import Image from "next/image";
import { useTranslations } from "next-intl";
import type { PassportNoteItem } from "@/features/passport/types/passport";

type PassportStampItemProps = {
  item: PassportNoteItem;
  /** 도장 그림 한 변(px) */
  imageSize: number;
};

/**
 * 스탬프 한 칸: 도장 그림(모양 그대로) + 사찰 이름 + 받은 날짜.
 * 받지 않은 곳은 회색 윤곽(사찰별 도안이 없으면 공통 점선 원)과 단서 한 줄입니다. 노트와 홈 패스포트 카드가 함께 씁니다.
 */
export default function PassportStampItem({ item, imageSize }: PassportStampItemProps) {
  const t = useTranslations("Passport.stamp");
  const isCollected = item.collectedDate !== null;

  return (
    <>
      <span
        className="relative flex items-center justify-center"
        style={{ width: imageSize, height: imageSize }}
      >
        {item.imageUrl && (
          <Image
            src={item.imageUrl}
            alt={
              isCollected
                ? t("alt", { temple: item.templeName })
                : item.clue
                  ? t("hiddenAltClue", { clue: item.clue })
                  : t("hiddenAlt")
            }
            width={imageSize}
            height={imageSize}
            className={`h-full w-full object-contain ${isCollected ? "" : "opacity-[0.16] brightness-0"}`}
          />
        )}
        {/* 사찰별 도안이 없는 받지 않은 곳: 공통 회색 윤곽 */}
        {!item.imageUrl && !isCollected && (
          <span
            aria-hidden="true"
            className="h-[78%] w-[78%] rounded-full border-2 border-dashed border-ink/15"
          />
        )}
      </span>
      {isCollected && (
        <strong className="font-(family-name:--font-passport-title) text-[15px] font-normal tracking-[0.06em]">
          {item.templeName}
        </strong>
      )}
      <span className="text-[10px] leading-snug break-keep text-muted">
        {item.collectedDate !== null
          ? t("collected", { date: item.collectedDate })
          : item.clue
            ? t("clue", { clue: item.clue })
            : t("notYet")}
      </span>
    </>
  );
}
