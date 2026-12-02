/**
 * 에디터에 넣을 사진 파일 규칙. 미디어 서비스 규칙(MED-UPL-03)과 같습니다.
 * 사용자를 돕기 위한 검사이고, 최종 검사는 S3 서명과 미디어·커뮤니티 서버가 합니다.
 */

/** 받을 수 있는 사진 종류와 저장 확장자. JPEG는 커뮤니티 규칙에 맞춰 항상 jpg로 씁니다. */
export const IMAGE_EXTENSIONS: Record<string, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** 파일 고르기 창에 보일 종류 */
export const IMAGE_ACCEPT = Object.keys(IMAGE_EXTENSIONS).join(",");

/** 사진 한 장 최대 크기 (10MB) */
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** 한 번에 고를 수 있는 사진 수 (파일 정보 저장 API가 한 번에 받는 수) */
export const IMAGE_MAX_PER_PICK = 10;

/**
 * 고른 사진을 검사해 넣을 수 있는 것만 돌려줍니다.
 * currentCount는 본문에 이미 있는 사진 수, maxCount는 글 하나에 넣을 수 있는 최대 수입니다.
 */
export function pickAllowedImages(
  files: File[],
  currentCount: number,
  maxCount: number,
): { files: File[]; error: string | null } {
  const errors = new Set<string>();
  const allowed: File[] = [];

  for (const file of files) {
    if (!IMAGE_EXTENSIONS[file.type]) {
      errors.add("jpg·png·webp 사진만 넣을 수 있어요.");
    } else if (file.size === 0 || file.size > IMAGE_MAX_BYTES) {
      errors.add("사진은 한 장에 10MB까지 넣을 수 있어요.");
    } else {
      allowed.push(file);
    }
  }

  if (allowed.length > IMAGE_MAX_PER_PICK) {
    errors.add(`한 번에 ${IMAGE_MAX_PER_PICK}장까지 고를 수 있어요.`);
    allowed.length = IMAGE_MAX_PER_PICK;
  }

  const room = Math.max(0, maxCount - currentCount);
  if (allowed.length > room) {
    errors.add(`사진은 글 하나에 ${maxCount}장까지 넣을 수 있어요.`);
    allowed.length = room;
  }

  return { files: allowed, error: errors.size > 0 ? [...errors].join(" ") : null };
}
