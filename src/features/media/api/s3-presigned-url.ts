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

type MediaS3Config = {
  bucket: string;
  client: S3Client;
};

let cachedMediaS3Config: MediaS3Config | undefined;

/**
 * S3 설정은 업로드 URL을 처음 만들 때 한 번만 읽습니다.
 * 파일을 불러오는 순간에 읽지 않으므로 환경변수가 빠져도 이 기능 밖의 화면은 영향을 받지 않습니다.
 * 지역은 Vercel이 함수 실행 지역으로 채우는 AWS_REGION 대신 MEDIA_S3_REGION을 읽습니다.
 */
function getMediaS3Config(): MediaS3Config {
  if (cachedMediaS3Config) {
    return cachedMediaS3Config;
  }

  const client = new S3Client({
    region: requireEnv("MEDIA_S3_REGION"),
    credentials: {
      accessKeyId: requireEnv("AWS_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("AWS_SECRET_ACCESS_KEY"),
    },
  });

  cachedMediaS3Config = {
    bucket: requireEnv("MEDIA_S3_BUCKET"),
    client,
  };

  return cachedMediaS3Config;
}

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
  const { bucket, client } = getMediaS3Config();
  const extension = extensionByMimeType[parsed.mimeType];
  const storageKey = `media/${crypto.randomUUID()}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: storageKey,
    ContentType: parsed.mimeType,
    ContentLength: parsed.fileSize,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: 300,
    signableHeaders: new Set(["content-type", "content-length"]),
  });

  return {
    uploadUrl,
    storageKey,
  };
}
