import type { Metadata } from "next";
import { Fraunces, Hahmlet } from "next/font/google";
import { getMyPassport } from "@/features/passport/api/passport-api";
import PassportTemplate from "@/features/passport/components/templates/PassportTemplate";

export const metadata: Metadata = {
  title: "패스포트",
};

// 패스포트 디자인 글꼴 (2026-11-30 결정 B안): 제목은 함렛, 숫자는 Fraunces
const passportTitleFont = Hahmlet({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-passport-title",
});

const passportNumberFont = Fraunces({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-passport-number",
});

/** 마이페이지 패스포트 (임시 데이터) */
export default async function MyPassportPage() {
  const passport = await getMyPassport();

  return (
    <div className={`${passportTitleFont.variable} ${passportNumberFont.variable}`}>
      <PassportTemplate passport={passport} />
    </div>
  );
}
