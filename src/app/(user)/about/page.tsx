import type { Metadata } from "next";
import { AboutPage } from "@/features/about/components/templates/AboutPage";
import { passportTitleFont } from "@/features/passport/assets/passport-title-font";

export const metadata: Metadata = {
  title: "너바나 소개",
  description: "너바나가 제안하는 사찰에서의 쉼과 처음 떠나는 템플스테이 안내를 만나보세요.",
};

/** 첫 화면 제목에 패스포트와 같은 조선100년체(공용 글꼴)를 씁니다 */
export default function Page() {
  return (
    <div className={passportTitleFont.variable}>
      <AboutPage />
    </div>
  );
}
