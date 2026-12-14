import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import TempleExplorer from "@/features/temple/components/organisms/TempleExplorer";
import PageHero from "@/shared/components/layout/PageHero";

type TemplesTemplateProps = ComponentProps<typeof TempleExplorer>;

/** 사찰 찾기 화면 배치: 위 PageHero, 아래 지도 + 사찰 목록 */
export default function TemplesTemplate(props: TemplesTemplateProps) {
  const t = useTranslations("Temples");

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title={t("heroTitle")}
        description={t("heroDescription")}
        image="/images/hero/temple.jpg"
      />

      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-10">
        <TempleExplorer {...props} />
      </div>
    </main>
  );
}
