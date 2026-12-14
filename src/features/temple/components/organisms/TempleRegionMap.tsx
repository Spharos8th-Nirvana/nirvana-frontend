import {
  islandPaths,
  koreaRegions,
  MAINLAND,
  MAP_HEIGHT,
  MAP_WIDTH,
  provincePaths,
  regionMapAreas,
  type KoreaRegionGroup,
} from "@/shared/data/korea-map";
import { EASE_OUT } from "@/features/temple/utils/temple-detail-style";
import { useTranslations } from "next-intl";

type TempleRegionMapProps = {
  selected: KoreaRegionGroup | null;
  hovered: KoreaRegionGroup | null;
  counts: Record<KoreaRegionGroup, number>;
  onToggle: (region: KoreaRegionGroup) => void;
  onHover: (region: KoreaRegionGroup | null) => void;
};

const mainlandTransform = `translate(${MAINLAND.x} ${MAINLAND.y}) scale(${MAINLAND.scale})`;

/** 지도 색: 고른 지역 = 딥 그린, 사찰 있음 = 라임, 준비 중 = 옅은 세이지 */
const MAP_COLORS = {
  selected: "var(--color-primary)",
  available: "var(--color-action)",
  availableHover: "#c4e06a",
  empty: "var(--color-sage-04)",
  emptyHover: "var(--color-sage-06)",
};

/**
 * 사찰 찾기 지도 패널 (넓은 화면에서만 보임).
 * 지역을 누르면 선택, 다시 누르면 해제. 키보드로는 같은 일을 하는 지역 칩을 씁니다(지도는 그림 취급).
 */
export default function TempleRegionMap({
  selected,
  hovered,
  counts,
  onToggle,
  onHover,
}: TempleRegionMapProps) {
  const t = useTranslations("Temples.map");
  const tRegion = useTranslations("Common.regionGroups");
  const fillOf = (region: KoreaRegionGroup) => {
    if (selected === region) return MAP_COLORS.selected;
    if (hovered === region)
      return counts[region] > 0 ? MAP_COLORS.availableHover : MAP_COLORS.emptyHover;
    return counts[region] > 0 ? MAP_COLORS.available : MAP_COLORS.empty;
  };
  // 한 지역을 고르면 나머지는 흐리게 해서 선택이 바로 보이게 합니다.
  const opacityOf = (region: KoreaRegionGroup) =>
    selected && selected !== region && hovered !== region ? 0.45 : 1;

  const selectedLabel = selected ? tRegion(selected) : undefined;
  // 지도 아래 안내: 마우스를 올린 지역 → 고른 지역 → 기본 안내
  const focus = hovered ?? selected;
  const caption = focus
    ? counts[focus] > 0
      ? t("captionCount", { region: tRegion(focus), count: counts[focus] })
      : t("captionPreparing", { region: tRegion(focus) })
    : t("captionHint");

  return (
    <section
      aria-labelledby="temple-map-title"
      className="hidden rounded-3xl bg-subtle p-6 lg:sticky lg:top-24 lg:block"
    >
      <h2 id="temple-map-title" className="font-section-title text-xl font-normal text-primary">
        {t("title")}
      </h2>

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        aria-label={selectedLabel ? t("labelSelected", { region: selectedLabel }) : t("label")}
        className="mx-auto mt-4 block w-full"
      >
        <g transform={mainlandTransform}>
          {provincePaths.map((path, index) => (
            <path
              key={index}
              d={path.d}
              fill={fillOf(path.region)}
              fillOpacity={opacityOf(path.region)}
              stroke="var(--color-subtle)"
              strokeWidth={path.thinStroke ? 0.6 : 1.2}
              strokeLinejoin="round"
              className="cursor-pointer transition-[fill,fill-opacity] duration-150 ease-out motion-reduce:transition-none"
              onClick={() => onToggle(path.region)}
              onMouseEnter={() => onHover(path.region)}
              onMouseLeave={() => onHover(null)}
            />
          ))}

          {/*
            사찰 수 동그라미
            - 아무것도 안 골랐을 때: 딥 그린 바탕 + 흰 숫자
            - 고른 지역: 흰 바탕 + 초록 숫자로 뒤집고 조금 키움
            - 나머지 지역: 흰 바탕 + 흐린 숫자로 바꾸고 지역처럼 흐리게 (고른 곳만 진하게 보이도록)
          */}
          {koreaRegions
            .filter((region) => counts[region.id] > 0)
            .map((region) => {
              const [x, y] = regionMapAreas[region.id].badge;
              const active = selected === region.id;
              const dimmed = selected !== null && !active;
              return (
                // 크기 변화는 r 대신 transform(scale)으로 (사파리에서도 부드럽게)
                <g
                  key={region.id}
                  className={`pointer-events-none transition-[transform,opacity] duration-200 ${EASE_OUT} motion-reduce:transition-none`}
                  opacity={opacityOf(region.id)}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center",
                    transform: active ? "scale(1.25)" : "scale(1)",
                  }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={11}
                    fill={selected ? "#ffffff" : "var(--color-primary)"}
                    stroke={
                      active ? "var(--color-primary)" : dimmed ? "var(--color-sage-06)" : "none"
                    }
                    strokeWidth={active ? 1.6 : 1}
                  />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={700}
                    fill={
                      active ? "var(--color-primary)" : dimmed ? "var(--color-muted)" : "#ffffff"
                    }
                  >
                    {counts[region.id]}
                  </text>
                </g>
              );
            })}
        </g>

        {islandPaths.map((island) => (
          <path
            key={island.name}
            d={island.d}
            transform={`translate(${island.at[0] - island.center[0]} ${island.at[1] - island.center[1]})`}
            fill={fillOf(island.region)}
            fillOpacity={opacityOf(island.region)}
          />
        ))}
      </svg>

      <p aria-hidden="true" className="mt-3 min-h-5 text-center text-sm font-semibold text-primary">
        {caption}
      </p>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-sm bg-action" />
          {t("legendAvailable")}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-sm bg-primary" />
          {t("legendSelected")}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-sm bg-sage-04" />
          {t("legendEmpty")}
        </li>
      </ul>
    </section>
  );
}
