"use client";

import { useId } from "react";
import {
  islandPaths,
  MAINLAND,
  MAP_HEIGHT,
  MAP_WIDTH,
  provincePaths,
  regionMapAreas,
} from "@/features/passport/data/korea-map";
import type { MyPassport, PassportRegionGroup } from "@/features/passport/types/passport";
import {
  countStampsByRegion,
  getMapZoom,
  getRegionGroup,
  getRegionLabel,
  getRegionShade,
  getTempleMarkers,
  getVisitedTemples,
  passportRegions,
  isDarkShade,
  toMapPercent,
  toScreenPoint,
} from "@/features/passport/utils/passport";

type PassportMapProps = {
  passport: MyPassport;
  /** 고른 지역. null이면 전체 지도 */
  region: PassportRegionGroup | null;
  onRegionChange: (region: PassportRegionGroup | null) => void;
};

/**
 * 패스포트 왼쪽 지도 종이.
 * 다녀온 지역만 색을 칠하고(모은 수가 많을수록 짙게), 지역을 고르면 그 지역으로 확대합니다.
 */
export default function PassportMap({ passport, region, onRegionChange }: PassportMapProps) {
  // SVG 무늬·필터 이름이 화면에서 겹치지 않게 고유 id를 씁니다.
  const svgId = useId().replace(/:/g, "");
  const fogPatternId = `passport-fog-${svgId}`;
  const fiberFilterId = `passport-fiber-${svgId}`;

  const counts = countStampsByRegion(passport);
  const maxCount = Math.max(...Object.values(counts));
  const totalCount = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const zoom = getMapZoom(region);

  const templeMarkers = region
    ? getTempleMarkers(
        getVisitedTemples(passport).filter(
          (temple) => getRegionGroup(temple.regionCode) === region,
        ),
        zoom.scale,
      )
    : [];
  // 고른 지역 색이 짙으면 사찰 점을 밝게 해서 잘 보이게 합니다.
  const isDarkRegion = region !== null && isDarkShade(getRegionShade(counts[region], maxCount));

  const title = region ? getRegionLabel(region) : "다녀온 곳";
  const titleCount = region ? counts[region] : totalCount;

  // 지역 색: 다녀온 곳은 모은 수만큼 짙게, 안 간 곳은 점무늬. 다른 지역을 골랐으면 흐리게
  const getPathStyle = (pathRegion: PassportRegionGroup) => {
    const shade = getRegionShade(counts[pathRegion], maxCount);
    const isSelected = region === pathRegion;
    const isDimmed = region !== null && !isSelected;

    return {
      fill: shade ?? (isSelected ? "#e2ddd2" : `url(#${fogPatternId})`),
      fillOpacity: shade && isDimmed ? 0.35 : 1,
      thinStroke: shade ?? "#e3ded3",
    };
  };

  // 같은 지역을 다시 누르면 전체 지도로 돌아갑니다.
  const toggleRegion = (next: PassportRegionGroup) => {
    onRegionChange(region === next ? null : next);
  };

  return (
    <section
      aria-labelledby="passport-map-title"
      className="relative -rotate-[0.7deg] bg-[#fbf9f4] px-6 pt-7 pb-8 shadow-[0_1px_2px_rgba(70,55,40,0.12),0_6px_16px_rgba(70,55,40,0.08)] sm:px-8"
    >
      {/* 한지 섬유 결 */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <filter id={fiberFilterId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.1" numOctaves={3} seed={6} />
            <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 1.6 -1.12" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${fiberFilterId})`} opacity="0.5" />
      </svg>

      <div className="relative flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3
            id="passport-map-title"
            className="flex items-baseline gap-2.5 font-(family-name:--font-passport-title) text-2xl font-semibold tracking-[0.06em] text-ink"
          >
            {title}
            <span className="font-(family-name:--font-passport-number) text-2xl tracking-normal text-[#a33a2c]">
              <span className="sr-only">모은 스탬프 </span>
              {titleCount}
            </span>
          </h3>
          <button
            type="button"
            onClick={() => onRegionChange(null)}
            disabled={!region}
            className="h-8 shrink-0 rounded-md px-1 text-xs text-ink-control transition-opacity duration-300 disabled:cursor-default disabled:opacity-40"
          >
            <span aria-hidden="true">←</span> 전체 지도
          </button>
        </div>

        <div
          role="group"
          aria-label="지역 고르기"
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-7"
        >
          {passportRegions.map((item) => {
            const isActive = region === item.id;
            const count = counts[item.id];

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => toggleRegion(item.id)}
                className={`h-7 rounded-full border text-xs whitespace-nowrap transition-colors ${
                  isActive
                    ? "border-ink bg-ink text-white"
                    : count > 0
                      ? "border-[rgba(90,75,60,0.25)] bg-[rgba(255,253,248,0.8)] text-ink-control"
                      : "border-dashed border-[#b3a995] bg-[rgba(236,232,223,0.7)] text-muted"
                }`}
              >
                {item.label}
                {count > 0 && (
                  <span className="ml-1 font-(family-name:--font-passport-number) opacity-75">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 지도: 지역을 고르면 이 상자 전체를 확대·이동합니다 */}
      <div
        className="relative mt-5 w-full overflow-hidden"
        style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
      >
        <div
          className="absolute inset-0 origin-top-left transition-transform duration-700 ease-[cubic-bezier(0.3,0.1,0.2,1)] motion-reduce:transition-none"
          style={{
            transform: `translate(${(zoom.x / MAP_WIDTH) * 100}%, ${(zoom.y / MAP_HEIGHT) * 100}%) scale(${zoom.scale})`,
          }}
        >
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <pattern id={fogPatternId} width="5" height="5" patternUnits="userSpaceOnUse">
                <rect width="5" height="5" fill="#ece8df" />
                <circle cx="2.5" cy="2.5" r="0.7" fill="#cfc7b8" />
              </pattern>
            </defs>
            {/* 본토와 제주도: 크게 보이도록 키우고 옮겨서 그립니다 */}
            <g transform={`translate(${MAINLAND.x} ${MAINLAND.y}) scale(${MAINLAND.scale})`}>
              {provincePaths.map((path, index) => {
                const style = getPathStyle(path.region);

                return (
                  <path
                    key={index}
                    d={path.d}
                    fill={style.fill}
                    fillOpacity={style.fillOpacity}
                    stroke={path.thinStroke ? style.thinStroke : "#fbf9f4"}
                    strokeWidth={path.thinStroke ? 0.6 : 2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    onClick={() => toggleRegion(path.region)}
                    className="cursor-pointer transition-[fill-opacity] duration-300"
                  />
                );
              })}
            </g>

            {/* 따로 놓는 섬: 백령도(왼쪽 끝), 울릉도·독도(오른쪽) */}
            {islandPaths.map((island) => {
              const style = getPathStyle(island.region);
              const [fromX, fromY] = island.center;
              const [toX, toY] = island.at;

              return (
                <path
                  key={island.name}
                  d={island.d}
                  transform={`translate(${toX - MAINLAND.scale * fromX} ${toY - MAINLAND.scale * fromY}) scale(${MAINLAND.scale})`}
                  fill={style.fill}
                  fillOpacity={style.fillOpacity}
                  stroke={style.thinStroke}
                  strokeWidth={0.6}
                  vectorEffect="non-scaling-stroke"
                  onClick={() => toggleRegion(island.region)}
                  className="cursor-pointer transition-[fill-opacity] duration-300"
                />
              );
            })}
          </svg>
        </div>

        {/*
          숫자 동그라미와 사찰 이름은 확대 상자 밖에 둡니다.
          위치만 지도와 같은 속도로 옮겨서, 확대·축소 중에도 크기가 튀지 않습니다.
        */}
        {passportRegions.map((item) => {
          const count = counts[item.id];
          if (count <= 0) return null;
          const [badgeX, badgeY] = regionMapAreas[item.id].badge;
          const { x, y } = toScreenPoint(badgeX, badgeY);
          const isFaded = region !== null && region !== item.id;

          return (
            <span
              key={item.id}
              aria-hidden="true"
              className="pointer-events-none absolute flex size-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[rgba(122,63,48,0.25)] bg-[#fbf9f4] font-(family-name:--font-passport-number) text-[13px] font-semibold text-[#7a3f30] shadow-[0_1px_3px_rgba(90,60,40,0.22)] transition-[left,top,opacity] duration-700 ease-[cubic-bezier(0.3,0.1,0.2,1)] motion-reduce:transition-none"
              style={{ ...toMapPercent(x, y, zoom), opacity: isFaded ? 0.25 : 1 }}
            >
              {count}
            </span>
          );
        })}

        {/* 확대했을 때: 다녀온 사찰 위치와 이름 (확대가 끝날 즈음 나타남) */}
        {templeMarkers.map((marker) => {
          const isLeft = marker.labelSide === "left";

          return (
            <span
              key={marker.templeUuid}
              className={`pointer-events-none absolute flex -translate-y-1/2 items-center gap-1 text-[11px] font-bold whitespace-nowrap text-ink transition-opacity delay-500 duration-300 starting:opacity-0 motion-reduce:transition-none ${
                isLeft ? "flex-row-reverse" : ""
              }`}
              style={{
                ...toMapPercent(marker.x, marker.y, zoom),
                translate: isLeft ? "calc(-100% + 5px) -50%" : "-5px -50%",
              }}
            >
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full border ${
                  isDarkRegion ? "border-[#7a3f30] bg-[#fbf6ea]" : "border-[#fbf6ea] bg-[#a33a2c]"
                }`}
              />
              <span className="rounded-sm bg-[rgba(251,249,244,0.85)] px-1">{marker.name}</span>
            </span>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {region ? `${title} 지역을 확대했어요. 모은 스탬프 ${titleCount}개` : ""}
      </p>
    </section>
  );
}
