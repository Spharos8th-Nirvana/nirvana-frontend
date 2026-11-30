"use client";

import { useState } from "react";
import PassportMap from "@/features/passport/components/organisms/PassportMap";
import type { MyPassport, PassportRegionGroup } from "@/features/passport/types/passport";

type PassportTemplateProps = {
  passport: MyPassport;
};

/**
 * 마이페이지 패스포트: 왼쪽 지도 종이 + 오른쪽 한지 노트.
 * 고른 지역은 여기서 관리합니다. (다음 작업에서 노트도 같은 지역을 보여 줍니다)
 */
export default function PassportTemplate({ passport }: PassportTemplateProps) {
  const [region, setRegion] = useState<PassportRegionGroup | null>(null);

  return (
    <section>
      <h2 className="text-xl font-bold text-ink">패스포트</h2>

      <div className="mt-6 grid items-start gap-10 xl:grid-cols-2">
        <PassportMap passport={passport} region={region} onRegionChange={setRegion} />

        {/* 한지 노트 자리 (다음 Issue에서 만듭니다) */}
        <div
          aria-hidden="true"
          className="hidden aspect-[500/620] border border-dashed border-border xl:block"
        />
      </div>
    </section>
  );
}
