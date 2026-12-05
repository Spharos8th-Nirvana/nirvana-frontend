import type { Metadata } from "next";
import localFont from "next/font/local";
import { getMyPassport } from "@/features/passport/api/passport-api";
import PassportTemplate from "@/features/passport/components/templates/PassportTemplate";

export const metadata: Metadata = {
  title: "패스포트",
};

const passportTitleFont = localFont({
  src: "../../../../features/passport/assets/fonts/ChosunCentennial.woff2",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-passport-title",
});

/** 마이페이지 패스포트 (임시 데이터) */
export default async function MyPassportPage() {
  const passport = await getMyPassport();

  return (
    <div className={passportTitleFont.variable}>
      <PassportTemplate passport={passport} />
    </div>
  );
}
