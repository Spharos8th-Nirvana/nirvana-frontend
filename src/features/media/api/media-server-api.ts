import "server-only";

import { serverApiRequest } from "@/lib/api/server-api-client";
import {
  mediaRegisterRequestSchema,
  type MediaRegisterRequest,
} from "@/features/media/schemas/media";
import type { MediaRegisterResponse } from "@/features/media/types/media";

/**
 * S3 업로드가 끝난 파일 정보를 Media 서비스에 등록합니다.
 * 브라우저에서 직접 호출하지 않고 Next 서버에서만 호출합니다.
 */
export async function registerMediaFiles(
  input: MediaRegisterRequest,
): Promise<MediaRegisterResponse> {
  const request = mediaRegisterRequestSchema.parse(input);

  return serverApiRequest<MediaRegisterResponse>("/api/v1/media", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}
