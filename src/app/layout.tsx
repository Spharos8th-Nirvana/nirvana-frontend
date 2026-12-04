import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const cafe24Dangdanghae = localFont({
  src: "./fonts/Cafe24Dangdanghae.woff",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-cafe24-dangdanghae",
});

const aritaDotum = localFont({
  src: "./fonts/AritaDotumKR-Medium.ttf",
  weight: "500",
  display: "swap",
  preload: false,
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
  variable: "--font-arita-dotum",
});

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  weight: "45 920",
  display: "swap",
  preload: false,
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
  variable: "--font-pretendard",
});

export const metadata: Metadata = {
  title: {
    default: "NIRVANA",
    template: "%s | NIRVANA",
  },
  description: "한국 사찰 체험 프로그램 예약 플랫폼 NIRVANA",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ko" className={`${pretendard.variable} ${cafe24Dangdanghae.variable} ${aritaDotum.variable}`}>
      <body>{children}</body>
    </html>
  );
}
