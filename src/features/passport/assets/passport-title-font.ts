import localFont from "next/font/local";

/**
 * 패스포트 제목 글꼴 (조선100년체). 마이페이지 패스포트와 홈 패스포트 카드가 함께 씁니다.
 * 패스포트를 보여 주는 곳에서만 쓰므로 미리 불러오지 않습니다.
 */
export const passportTitleFont = localFont({
  src: "./fonts/ChosunCentennial.woff2",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-passport-title",
});
