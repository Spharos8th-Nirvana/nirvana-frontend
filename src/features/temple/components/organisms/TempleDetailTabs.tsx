"use client";

import { useState } from "react";
import TempleIntroduction from "@/features/temple/components/organisms/TempleIntroduction";
import TempleFacilities from "@/features/temple/components/organisms/TempleFacilities";
import TemplePrograms from "@/features/temple/components/organisms/TemplePrograms";
import type { Program } from "@/features/program/types/program";
import TempleReviews, {
  type TempleReviewItem,
} from "@/features/temple/components/organisms/TempleReviews";
import TempleNotices from "@/features/temple/components/organisms/TempleNotices";
import type { TempleNotice } from "@/features/temple/data/temple-notices";

const tabs = [
  { id: "intro", label: "사찰 소개" },
  { id: "facilities", label: "시설 안내" },
  { id: "programs", label: "체험 프로그램" },
  { id: "reviews", label: "체험 리뷰" },
  { id: "notices", label: "공지사항" },
];

type TempleDetailTabsProps = {
  templeId: string;
  templeName: string;
  address: string;
  phone: string;
  introduction: string;
  directions: string;
  /** 시설 안내 사진 */
  facilityImages: string[];
  programs: Program[];
  reviews: TempleReviewItem[];
  /** 후기를 불러오지 못했을 때 true */
  reviewsLoadFailed?: boolean;
  initialTab?: string;
  notices: TempleNotice[];
};

export default function TempleDetailTabs({
  templeId,
  initialTab,
  templeName,
  address,
  phone,
  introduction,
  directions,
  facilityImages,
  programs,
  reviews,
  reviewsLoadFailed,
  notices,
}: TempleDetailTabsProps) {
  const [activeTab, setActiveTab] = useState(initialTab || "intro");

  return (
    <section id="reviews-section" className="mt-16">
      {/* 탭 메뉴 */}
      <div className="flex overflow-x-auto border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 px-5 py-4 text-sm transition-all ${
              activeTab === tab.id
                ? "border-b-2 border-primary font-bold text-primary"
                : "text-muted hover:font-bold hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 탭 콘텐츠 */}
      <div className="min-h-[300px] py-10">
        {activeTab === "intro" && (
          <TempleIntroduction
            name={templeName}
            address={address}
            phone={phone}
            introduction={introduction}
            directions={directions}
          />
        )}

        {activeTab === "facilities" && (
          <TempleFacilities templeName={templeName} images={facilityImages} />
        )}

        {activeTab === "programs" && <TemplePrograms programs={programs} />}

        {activeTab === "reviews" && (
          <TempleReviews reviews={reviews} loadFailed={reviewsLoadFailed} />
        )}

        {activeTab === "notices" && <TempleNotices templeId={Number(templeId)} notices={notices} />}
      </div>
    </section>
  );
}
