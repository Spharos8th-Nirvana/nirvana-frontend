/** 본문 HTML의 사진 주소 끝부분: /media/{mediaUuid}.{확장자} (미디어 서버 저장 규칙) */
const CONTENT_IMAGE_PATTERN =
  /<img\b[^>]*\bsrc="[^"]*\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(?:jpg|png|webp)"/i;

/**
 * 본문에 넣은 첫 번째 사진의 mediaUuid. 사진이 없으면 undefined.
 * 대표 사진(thumbnailMediaUuid)은 본문 사진 중 하나여야 해서 이 값을 씁니다. (최종 확인은 백엔드)
 */
export function getFirstContentMediaUuid(html: string): string | undefined {
  return CONTENT_IMAGE_PATTERN.exec(html)?.[1]?.toLowerCase();
}
