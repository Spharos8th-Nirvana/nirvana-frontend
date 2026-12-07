"use server";

import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { registerMediaFiles } from "@/features/media/api/media-server-api";
import { createMediaPresignedUrl } from "@/features/media/api/s3-presigned-url";
import {
  mediaPresignRequestSchema,
  mediaRegisterRequestSchema,
} from "@/features/media/schemas/media";
import type {
  MediaPresignedUrlActionResult,
  MediaRegisterActionResult,
} from "@/features/media/types/media";
/**
 * 로그인한 사용자의 이미지 업로드용 Presigned URL을 발급합니다.
 * 실제 파일은 브라우저가 반환된 URL로 S3에 직접 업로드합니다.
 */
export async function createMediaPresignedUrlAction(
  input: unknown,
): Promise<MediaPresignedUrlActionResult> {
  const parsed = mediaPresignRequestSchema.safeParse(input);

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "file",
      reason: issue.message,
    }));

    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "입력값을 확인해주세요.",
        details,
      },
    };
  }

  const accessToken = await getAccessToken();

  if (!accessToken) {
    return {
      ok: false,
      error: {
        code: "UNAUTHORIZED",
        message: "로그인이 필요합니다.",
      },
    };
  }

  try {
    const data = await createMediaPresignedUrl(parsed.data);

    return {
      ok: true,
      data,
    };
  } catch {
    return {
      ok: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "파일 업로드 준비에 실패했습니다. 잠시 후 다시 시도해주세요.",
      },
    };
  }
}

/**
 * S3 업로드가 끝난 파일을 Media 서비스에 등록합니다.
 * 인증 쿠키는 serverApiRequest가 Gateway 요청에 사용합니다.
 */
export async function registerMediaAction(input: unknown): Promise<MediaRegisterActionResult> {
  const parsed = mediaRegisterRequestSchema.safeParse(input);

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "files",
      reason: issue.message,
    }));

    return {
      ok: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "입력값을 확인해주세요.",
        details,
      },
    };
  }

  const accessToken = await getAccessToken();

  if (!accessToken) {
    return {
      ok: false,
      error: {
        code: "UNAUTHORIZED",
        message: "로그인이 필요합니다.",
      },
    };
  }

  try {
    const response = await registerMediaFiles(parsed.data);

    return {
      ok: true,
      data: response.data,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === "MEDIA_ALREADY_EXISTS") {
        return {
          ok: false,
          error: {
            code: "MEDIA_ALREADY_EXISTS",
            message: "이미 등록된 파일이 있습니다.",
            details: error.details,
          },
        };
      }

      if (error.code === "VALIDATION_FAILED" || error.status === 400) {
        return {
          ok: false,
          error: {
            code: "VALIDATION_FAILED",
            message: "입력값을 확인해주세요.",
            details: error.details,
          },
        };
      }

      if (error.code === "UNAUTHORIZED" || error.status === 401 || error.status === 403) {
        return {
          ok: false,
          error: {
            code: "UNAUTHORIZED",
            message: "로그인이 필요합니다.",
          },
        };
      }
    }

    return {
      ok: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "미디어 등록에 실패했습니다. 잠시 후 다시 시도해주세요.",
      },
    };
  }
}
