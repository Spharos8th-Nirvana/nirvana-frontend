import "server-only";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { mediaPresignRequestSchema, type MediaFileMetadata } from "@/features/media/schemas/media";

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} 환경변수가 설정되지 않았습니다.`);
  }

  return value;
}

const region = requireEnv("AWS_REGION");
const bucket = requireEnv("AWS_S3_BUCKET");
const accessKeyId = requireEnv("AWS_ACCESS_KEY_ID");
const secretAccessKey = requireEnv("AWS_SECRET_ACCESS_KEY");

const s3Client = new S3Client({
  region,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

const extensionByMimeType = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

/**
 * 브라우저가 S3에 직접 업로드할 Presigned URL을 생성합니다.
 * AWS 인증정보는 이 서버 파일 밖으로 노출되지 않습니다.
 */
export async function createMediaPresignedUrl(input: MediaFileMetadata) {
  const parsed = mediaPresignRequestSchema.parse(input);
  const extension = extensionByMimeType[parsed.mimeType];
  const storageKey = `media/${crypto.randomUUID()}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: storageKey,
    ContentType: parsed.mimeType,
    ContentLength: parsed.fileSize,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: 300,
    signableHeaders: new Set(["content-type", "content-length"]),
  });

  return {
    uploadUrl,
    storageKey,
  };
}
