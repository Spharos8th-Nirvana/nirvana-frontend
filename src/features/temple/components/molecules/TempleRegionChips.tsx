"use client";

import { koreaRegions, type KoreaRegionGroup } from "@/shared/data/korea-map";
import { useDragScroll } from "@/shared/hooks/useDragScroll";
import { useRef } from "react";
import { chipClassName } from "@/shared/components/ui/Button";
import { useTranslations } from "next-intl";

type TempleRegionChipsProps = {
  selected: KoreaRegionGroup | null;
  counts: Record<KoreaRegionGroup, number>;
  total: number;
  onSelect: (region: KoreaRegionGroup | null) => void;
  /** 칩에 마우스를 올리면 지도에서도 그 지역을 표시 */
  onHover: (region: KoreaRegionGroup | null) => void;
};

/** 사찰이 없는 지역: 공용 칩 모양에 점선 테두리 + 흐리게 */
const EMPTY_CHIP_EXTRA = "border-dashed opacity-60";

/**
 * 지역 칩: "전국" + 7개 지역 묶음.
 * 고른 칩만 딥 그린으로 채우고, 사찰 있는 지역은 흰 바탕 + 숫자, 없는 지역은 점선 테두리입니다.
 * 좁은 화면에서는 옆으로 밀어 보는 한 줄, 넓은 화면에서는 여러 줄로 감깁니다.
 */
export default function TempleRegionChips({
  selected,
  counts,
  total,
  onSelect,
  onHover,
}: TempleRegionChipsProps) {
  const t = useTranslations("Temples");
  const tRegion = useTranslations("Common.regionGroups");
  // 좁은 화면의 한 줄 칩을 마우스로도 끌어 옮길 수 있게 합니다. (손가락은 브라우저가 원래 밀어 줌)
  const chipsRef = useRef<HTMLDivElement>(null);
  const dragHandlers = useDragScroll(chipsRef);

  return (
    <div
      ref={chipsRef}
      {...dragHandlers}
      role="group"
      aria-label={t("regionPicker")}
      className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
    >
      <button
        type="button"
        aria-pressed={!selected}
        onClick={() => onSelect(null)}
        className={chipClassName({ selected: !selected })}
      >
        {t("all")} <span className="ml-0.5 tabular-nums opacity-70">{total}</span>
      </button>
      {koreaRegions.map((region) => {
        const active = selected === region.id;
        const count = counts[region.id];
        return (
          <button
            key={region.id}
            type="button"
            aria-pressed={active}
            // 다시 누르면 해제(전국)
            onClick={() => onSelect(active ? null : region.id)}
            onMouseEnter={() => onHover(region.id)}
            onMouseLeave={() => onHover(null)}
            className={chipClassName({
              selected: active,
              className: !active && count === 0 ? EMPTY_CHIP_EXTRA : "",
            })}
          >
            {tRegion(region.id)}
            {count > 0 && <span className="ml-1 tabular-nums opacity-70">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
