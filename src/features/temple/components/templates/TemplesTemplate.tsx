import type { ComponentProps } from "react";
import TempleExplorer from "@/features/temple/components/organisms/TempleExplorer";
import PageHero from "@/shared/components/layout/PageHero";

type TemplesTemplateProps = ComponentProps<typeof TempleExplorer>;

/** 사찰 찾기 화면 배치: 위 PageHero, 아래 지도 + 사찰 목록 */
export default function TemplesTemplate(props: TemplesTemplateProps) {
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="사찰 찾기"
        description="지도에서 지역을 고르고, 마음에 드는 사찰을 찾아보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-10">
        <TempleExplorer {...props} />
      </div>
    </main>
  );
}
