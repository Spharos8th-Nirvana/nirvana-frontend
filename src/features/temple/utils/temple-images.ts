import type { TempleDetailResponse, TempleImageResponse } from "@/features/temple/types/temple";

export type TempleImages = {
  /** 대표 사진. 없으면 null */
  representative: string | null;
  /** 상단 슬라이드: 대표 사진 먼저, 그다음 소개 사진 (sortOrder 순) */
  slides: string[];
  /** 시설 안내 탭 사진 (sortOrder 순) */
  guide: string[];
};

/** https 사진 주소인지 (목록의 thumbnailUrl 등) */
export const isImageUrl = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("https://");

const isImage = (image: TempleImageResponse | null | undefined): image is TempleImageResponse =>
  Boolean(image && isImageUrl(image.mediaUrl));

const bySortOrder = (a: TempleImageResponse, b: TempleImageResponse) => a.sortOrder - b.sortOrder;

/** 사찰 상세 응답의 사진을 화면별로 나눕니다 */
export function toTempleImages(temple: TempleDetailResponse): TempleImages {
  const images = (temple.images ?? []).filter(isImage);
  const representative = images.find((image) => image.representative) ?? null;
  const introduction = images
    .filter((image) => image.usageType === "INTRODUCTION" && image !== representative)
    .sort(bySortOrder);
  const guide = images.filter((image) => image.usageType === "GUIDE").sort(bySortOrder);

  return {
    representative: representative?.mediaUrl ?? null,
    slides: [...(representative ? [representative] : []), ...introduction].map(
      (image) => image.mediaUrl,
    ),
    guide: guide.map((image) => image.mediaUrl),
  };
}
