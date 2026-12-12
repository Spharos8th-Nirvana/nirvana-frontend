/**
 * 본문 사진 중 next/image로 불러올 수 있는 media CDN 주소인지.
 * (next.config.ts가 허용한 주소와 같은 기준: 서버 환경변수 MEDIA_CDN_BASE_URL로 시작하는 https 주소)
 * 서버 환경변수를 읽으므로 서버에서만 씁니다.
 */
export function isMediaCdnImage(src: string): boolean {
  const base = process.env.MEDIA_CDN_BASE_URL;
  if (!base || !base.startsWith("https://")) return false;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return src.startsWith(prefix);
}
