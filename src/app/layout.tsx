import type { Metadata } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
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
  // data-scroll-behavior: 페이지를 옮길 때는 부드러운 스크롤을 잠깐 끄고 바로 자리를 잡습니다.
  // (같은 페이지 안에서 움직일 때는 globals.css의 smooth가 그대로 적용)
  return (
    <html
      lang="ko"
      data-scroll-behavior="smooth"
      className={`${pretendard.variable} ${cafe24Dangdanghae.variable} ${aritaDotum.variable}`}
    >
      <body>
        {/* 헤더(Client Component)가 고른 언어의 글자를 쓸 수 있게 넘깁니다. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
