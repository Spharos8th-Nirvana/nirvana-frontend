import type { Metadata } from "next";
import { getMyPassport } from "@/features/passport/api/passport-api";
import { passportTitleFont } from "@/features/passport/assets/passport-title-font";
import PassportTemplate from "@/features/passport/components/templates/PassportTemplate";

export const metadata: Metadata = {
  title: "패스포트",
};

/** 마이페이지 패스포트 (임시 데이터) */
export default async function MyPassportPage() {
  const passport = await getMyPassport();

  return (
    <div className={passportTitleFont.variable}>
      <PassportTemplate passport={passport} />
    </div>
  );
}
