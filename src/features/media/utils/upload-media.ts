import { createMediaPresignedUrlAction, registerMediaAction } from "@/actions/media";
import { uploadMediaToS3 } from "@/features/media/api/s3-upload-api";
import type { MediaActionError, MediaRegisterResponseItem } from "@/features/media/types/media";

export type MediaUploadResult =
  | {
      ok: true;
      data: MediaRegisterResponseItem;
    }
  | {
      ok: false;
      error: MediaActionError;
    };

/**
 * 파일 하나의 전체 업로드 흐름입니다.
 *
 * 1. Next Server Action에서 Presigned URL 발급
 * 2. 브라우저에서 S3로 직접 PUT
 * 3. 업로드 완료 후 Media 서비스에 등록
 */
export async function uploadMediaFile(file: File): Promise<MediaUploadResult> {
  const metadata = {
    originalFileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
  };

  const presignedResult = await createMediaPresignedUrlAction(metadata);

  if (!presignedResult.ok) {
    return presignedResult;
  }

  try {
    await uploadMediaToS3({
      uploadUrl: presignedResult.data.uploadUrl,
      file,
      mimeType: file.type,
    });
  } catch {
    return {
      ok: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "파일 업로드에 실패했습니다. 잠시 후 다시 시도해주세요.",
      },
    };
  }

  const registerResult = await registerMediaAction({
    files: [
      {
        ...metadata,
        storageKey: presignedResult.data.storageKey,
      },
    ],
  });

  if (!registerResult.ok) {
    return registerResult;
  }

  const media = registerResult.data[0];

  if (!media) {
    return {
      ok: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "미디어 응답이 비어 있습니다. 잠시 후 다시 시도해주세요.",
      },
    };
  }

  return {
    ok: true,
    data: media,
  };
}
