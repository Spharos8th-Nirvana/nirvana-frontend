import { useState } from "react";
import { MEDIA_MAX_FILE_SIZE, mediaMimeTypeSchema } from "@/features/media/schemas/media";
import { uploadMediaFile } from "@/features/media/utils/upload-media";

/**
 * HTML 에디터의 "사진 넣기"용 업로드. 파일 종류·크기를 먼저 확인하고 올린 뒤 본문에 넣을 주소를 돌려줍니다.
 * 실패하면 null을 돌려주고 imageError에 화면 문구를 담습니다. (커뮤니티 글쓰기·후기 작성이 함께 씀)
 */
export function useEditorImageUpload() {
  const [imageError, setImageError] = useState<string>();

  const handleImageUpload = async (file: File): Promise<string | null> => {
    setImageError(undefined);

    if (!mediaMimeTypeSchema.safeParse(file.type).success) {
      setImageError("JPG, PNG, WebP 이미지만 업로드할 수 있어요.");
      return null;
    }

    if (file.size > MEDIA_MAX_FILE_SIZE) {
      setImageError("이미지는 10MB 이하만 업로드할 수 있어요.");
      return null;
    }

    try {
      const result = await uploadMediaFile(file);

      if (!result.ok) {
        setImageError(result.error.message);
        return null;
      }

      return result.data.mediaUrl;
    } catch {
      setImageError("이미지 업로드에 실패했어요. 잠시 뒤 다시 시도해 주세요.");
      return null;
    }
  };

  return { imageError, handleImageUpload };
}
