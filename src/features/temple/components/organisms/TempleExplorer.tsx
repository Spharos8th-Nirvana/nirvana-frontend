"use client";

import { useState } from "react";
import type { KoreaRegionGroup } from "@/shared/data/korea-map";
import TempleListCard from "@/features/temple/components/molecules/TempleListCard";
import TempleRegionChips from "@/features/temple/components/molecules/TempleRegionChips";
import TempleSearchBox from "@/features/temple/components/molecules/TempleSearchBox";
import TempleRegionMap from "@/features/temple/components/organisms/TempleRegionMap";
import type { ExplorerTemple } from "@/features/temple/types/temple-explorer";
import { PRESSABLE } from "@/features/temple/utils/temple-detail-style";
import {
  countTemplesByRegion,
  filterTemples,
  getRegionLabel,
} from "@/features/temple/utils/temple-explorer";

type TempleExplorerProps = {
  temples: ExplorerTemple[];
  initialRegion: KoreaRegionGroup | null;
  initialKeyword: string;
};

/** 고른 지역·검색어를 주소에 남깁니다. (새로 불러오기·스크롤 이동 없음) */
function syncUrl(region: KoreaRegionGroup | null, keyword: string) {
  const url = new URL(window.location.href);
  if (region) url.searchParams.set("region", region);
  else url.searchParams.delete("region");
  if (keyword) url.searchParams.set("keyword", keyword);
  else url.searchParams.delete("keyword");
  window.history.replaceState(window.history.state, "", url);
}

/**
 * 사찰 찾기: 지도 · 지역 칩 · 검색 · 사찰 목록이 같은 선택 상태를 함께 씁니다.
 * - 넓은 화면(lg 이상): 왼쪽 지도, 오른쪽 검색 + 칩 + 목록. 카드에 마우스를 올리면 지도에 그 지역이 표시됩니다.
 * - 좁은 화면: 지도 없이 검색 → 칩(옆으로 밀기) → 목록.
 * - 목록은 서버에서 한 번 받고 화면에서 거릅니다. 백엔드는 시·도 코드 하나로만 거를 수 있어
 *   묶음(예: 부산·울산·경남)으로는 못 거르기 때문입니다.
 */
export default function TempleExplorer({
  temples,
  initialRegion,
  initialKeyword,
}: TempleExplorerProps) {
  const [selected, setSelected] = useState<KoreaRegionGroup | null>(initialRegion);
  const [hovered, setHovered] = useState<KoreaRegionGroup | null>(null);
  const [keyword, setKeyword] = useState(initialKeyword);

  const counts = countTemplesByRegion(temples);
  const visible = filterTemples(temples, selected, keyword);
  const query = keyword.trim();
  const selectedLabel = getRegionLabel(selected);

  const selectRegion = (region: KoreaRegionGroup | null) => {
    setSelected(region);
    syncUrl(region, query);
  };
  const toggleRegion = (region: KoreaRegionGroup) =>
    selectRegion(selected === region ? null : region);
  const changeKeyword = (value: string) => {
    setKeyword(value);
    syncUrl(selected, value.trim());
  };
  const resetAll = () => {
    setSelected(null);
    setKeyword("");
    syncUrl(null, "");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
      <TempleRegionMap
        selected={selected}
        hovered={hovered}
        counts={counts}
        onToggle={toggleRegion}
        onHover={setHovered}
      />

      <section aria-labelledby="temple-list-title" className="min-w-0">
        <div className="flex flex-col gap-4">
          <TempleSearchBox keyword={keyword} onChange={changeKeyword} />
          <TempleRegionChips
            selected={selected}
            counts={counts}
            total={temples.length}
            onSelect={selectRegion}
            onHover={setHovered}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2
              id="temple-list-title"
              aria-live="polite"
              className="font-section-title text-2xl font-normal text-primary"
            >
              {selectedLabel ?? "전국"} 사찰 <span className="tabular-nums">{visible.length}</span>
              곳
            </h2>
            <p className="mt-1 text-sm text-muted">
              {selected || query
                ? `전체 ${temples.length}곳 중${query ? ` · “${query}” 검색` : ""}`
                : "지역을 고르거나 이름으로 찾아보세요."}
            </p>
          </div>
          {(selected || query) && (
            <button
              type="button"
              onClick={resetAll}
              className={`rounded-full border border-border bg-white px-3.5 py-2 text-sm text-ink hover:border-primary ${PRESSABLE}`}
            >
              조건 지우기 <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        {visible.length > 0 ? (
          // 카드 열 수: 모바일 1 · 태블릿(지도 없음) 2 · 작은 노트북(지도 옆이 좁음) 1 · 넓은 화면 2
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {visible.map((temple) => (
              <li
                key={temple.templeUuid}
                onMouseEnter={() => setHovered(temple.regionGroup)}
                onMouseLeave={() => setHovered(null)}
              >
                <TempleListCard temple={temple} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-3xl bg-subtle px-6 py-14 text-center">
            <p className="font-semibold text-ink">
              {selectedLabel && !query
                ? `${selectedLabel} 지역 사찰은 준비 중이에요.`
                : "조건에 맞는 사찰이 없어요."}
            </p>
            <p className="mt-1 text-sm text-muted">다른 지역을 고르거나 검색어를 바꿔 보세요.</p>
            <button
              type="button"
              onClick={resetAll}
              className={`mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white ${PRESSABLE}`}
            >
              전체 사찰 {temples.length}곳 보기
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
