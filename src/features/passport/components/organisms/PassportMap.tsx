"use client";

import { useId } from "react";
import {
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
  regionShadeColors,
  toMapPercent,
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
  const inverseScale = 1 / zoom.scale;

  const templeMarkers = region
    ? getTempleMarkers(
        getVisitedTemples(passport).filter(
          (temple) => getRegionGroup(temple.regionCode) === region,
        ),
        zoom.scale,
      )
    : [];

  const title = region ? getRegionLabel(region) : "다녀온 곳";
  const titleCount = region ? counts[region] : totalCount;

  // 같은 지역을 다시 누르면 전체 지도로 돌아갑니다.
  const toggleRegion = (next: PassportRegionGroup) => {
    onRegionChange(region === next ? null : next);
  };

  return (
    <section
      aria-labelledby="passport-map-title"
      className="relative -rotate-[0.7deg] bg-[#fbf9f4] px-6 pt-7 pb-12 shadow-[0_1px_2px_rgba(70,55,40,0.12),0_6px_16px_rgba(70,55,40,0.08)] sm:px-8"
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
            {provincePaths.map((path, index) => {
              const shade = getRegionShade(counts[path.region], maxCount);
              const isSelected = region === path.region;
              const isDimmed = region !== null && !isSelected;
              const fill = shade ?? (isSelected ? "#e2ddd2" : `url(#${fogPatternId})`);

              return (
                <path
                  key={index}
                  d={path.d}
                  fill={fill}
                  fillOpacity={shade && isDimmed ? 0.35 : 1}
                  stroke={path.thinStroke ? (shade ?? "#e3ded3") : "#fbf9f4"}
                  strokeWidth={path.thinStroke ? 0.6 : 2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  onClick={() => toggleRegion(path.region)}
                  className="cursor-pointer transition-[fill-opacity] duration-300"
                />
              );
            })}
          </svg>

          {/* 확대했을 때: 다녀온 사찰 위치와 이름 */}
          {templeMarkers.map((marker) => {
            const isLeft = marker.labelSide === "left";

            return (
              <span
                key={marker.templeUuid}
                className={`pointer-events-none absolute flex items-center gap-1 text-[11px] font-bold whitespace-nowrap text-ink ${
                  isLeft ? "origin-right flex-row-reverse" : "origin-left"
                }`}
                style={{
                  ...toMapPercent(marker.x, marker.y),
                  transform: `translate(${isLeft ? "calc(-100% + 4.5px)" : "-4.5px"}, -50%) scale(${inverseScale})`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="size-[9px] shrink-0 rounded-full bg-[#a33a2c]"
                />
                {marker.name}
              </span>
            );
          })}

          {/* 지역마다 모은 수 (다녀온 지역만) */}
          {passportRegions.map((item) => {
            const count = counts[item.id];
            if (count <= 0) return null;
            const [x, y] = regionMapAreas[item.id].badge;
            const isFaded = region !== null && region !== item.id;

            return (
              <span
                key={item.id}
                aria-hidden="true"
                className="pointer-events-none absolute flex size-[30px] items-center justify-center rounded-full border border-[rgba(122,63,48,0.25)] bg-[#fbf9f4] font-(family-name:--font-passport-number) text-[17px] font-semibold text-[#7a3f30] shadow-[0_1px_3px_rgba(90,60,40,0.22)] transition-opacity duration-300"
                style={{
                  ...toMapPercent(x, y),
                  opacity: isFaded ? 0.25 : 1,
                  transform: `translate(-50%, -50%) scale(${inverseScale})`,
                }}
              >
                {count}
              </span>
            );
          })}
        </div>
      </div>

      {/* 범례: 모은 수가 많을수록 짙은 색 */}
      <div
        aria-hidden="true"
        className="absolute right-6 bottom-4 flex items-center gap-1.5 text-[11px] text-muted sm:right-8"
      >
        적게
        {regionShadeColors.map((color) => (
          <span key={color} className="h-2.5 w-4 rounded-xs" style={{ backgroundColor: color }} />
        ))}
        많이
      </div>

      <p aria-live="polite" className="sr-only">
        {region ? `${title} 지역을 확대했어요. 모은 스탬프 ${titleCount}개` : ""}
      </p>
    </section>
  );
}
