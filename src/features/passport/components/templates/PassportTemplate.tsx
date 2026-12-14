"use client";

import { useState } from "react";
import PassportMap from "@/features/passport/components/organisms/PassportMap";
import PassportNote from "@/features/passport/components/organisms/PassportNote";
import type { MyPassport, PassportRegionGroup } from "@/features/passport/types/passport";
import { passportPages } from "@/features/passport/utils/passport";

type PassportTemplateProps = {
  passport: MyPassport;
};

/**
 * 마이페이지 패스포트: 왼쪽 지도 종이 + 오른쪽 한지 노트.
 * 고른 지역을 여기서 관리해서, 지도에서 지역을 고르면 노트가 그 지역 쪽으로, 노트를 넘기면 지도도 그 지역으로 바뀝니다.
 */
export default function PassportTemplate({ passport }: PassportTemplateProps) {
  const [region, setRegion] = useState<PassportRegionGroup | null>(null);
  const pageIndex = passportPages.indexOf(region);

  const handlePageChange = (nextPageIndex: number) => {
    const nextRegion = passportPages[nextPageIndex];
    if (nextRegion !== undefined) setRegion(nextRegion);
  };

  return (
    <section>
      <h2 className="font-(family-name:--font-passport-title) text-2xl font-normal text-ink">패스포트</h2>
      {passport.stamps.length === 0 && (
        <p className="mt-2 text-sm text-muted">
          아직 받은 스탬프가 없어요. 템플스테이 체험을 마치면 이곳에 사찰 스탬프가 모여요.
        </p>
      )}

      {/*
        넓은 화면: 지도 종이와 노트를 같은 너비·같은 높이로 나란히 두고,
        그 아래 줄에 안내 글(지도 밑)과 쪽 넘기기(노트 밑)를 바탕 위에 둡니다.
      */}
      <div className="mt-6 grid gap-x-10 gap-y-6 xl:grid-cols-2">
        <PassportMap passport={passport} region={region} onRegionChange={setRegion} />
        <p className="self-center text-xs text-muted xl:col-start-1 xl:row-start-2">
          지역을 누르면 지도가 확대되고, 노트가 그 지역 쪽으로 넘어가요.
        </p>
        <PassportNote passport={passport} pageIndex={pageIndex} onPageChange={handlePageChange} />
      </div>
    </section>
  );
}
