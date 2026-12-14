import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AboutPage } from "@/features/about/components/templates/AboutPage";
import { passportTitleFont } from "@/features/passport/assets/passport-title-font";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

/** 첫 화면 제목에 패스포트와 같은 조선100년체(공용 글꼴)를 씁니다 */
export default function Page() {
  return (
    <div className={passportTitleFont.variable}>
      <AboutPage />
    </div>
  );
}
