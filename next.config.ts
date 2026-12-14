import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** next-intl: 언어 설정 파일(src/i18n/request.ts)을 연결합니다. */
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

type RemotePattern = { protocol: "https"; hostname: string; pathname?: string };

/**
 * 사찰 · 프로그램 사진은 media 서비스가 준 CDN 주소(mediaUrl)로 옵니다.
 * 주소의 앞부분은 서버 환경변수 MEDIA_CDN_BASE_URL(백엔드와 같은 값, 끝의 '/' 포함)로 받습니다.
 * 값이 없거나 https가 아니면 추가하지 않습니다.
 */
function mediaCdnPattern(): RemotePattern[] {
  const value = process.env.MEDIA_CDN_BASE_URL;
  if (!value) return [];
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return [];
    const basePath = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
    return [{ protocol: "https", hostname: url.hostname, pathname: `${basePath}**` }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    // next/image로 불러올 수 있는 외부 이미지 주소: 기본 사진(unsplash) + media CDN
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }, ...mediaCdnPattern()],
  },
};

export default withNextIntl(nextConfig);
