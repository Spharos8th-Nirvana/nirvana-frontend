import { z } from "zod";

/** Media 서비스의 최대 파일 크기: 10MB */
export const MEDIA_MAX_FILE_SIZE = 10_485_760;

/** Media 서비스가 허용하는 이미지 MIME 타입 */
export const mediaMimeTypeSchema = z.enum(["image/jpeg", "image/png", "image/webp"]);

/** MIME 타입에 맞는 S3 파일 확장자 */
const mediaExtensionByMimeType = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

/** 파일 업로드 전에 확인할 기본 정보 */
export const mediaFileMetadataSchema = z.object({
  originalFileName: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: "파일명이 필요합니다.",
    })
    .max(255, "파일명은 255자 이하로 입력해 주세요."),
  mimeType: mediaMimeTypeSchema,
  fileSize: z
    .number()
    .int("파일 크기는 정수여야 합니다.")
    .min(1, "빈 파일은 업로드할 수 없습니다.")
    .max(MEDIA_MAX_FILE_SIZE, "파일은 10MB 이하만 업로드할 수 있습니다."),
});

/** S3 storageKey 형식 */
const storageKeySchema = z
  .string()
  .regex(
    /^media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/,
    "storageKey 형식이 올바르지 않습니다.",
  );

/** Media 서비스 등록 요청의 파일 정보 */
export const mediaRegisterFileSchema = mediaFileMetadataSchema
  .extend({
    storageKey: storageKeySchema,
  })
  .superRefine((file, context) => {
    const expectedExtension = mediaExtensionByMimeType[file.mimeType];
    const actualExtension = file.storageKey.split(".").pop();

    if (actualExtension !== expectedExtension) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["storageKey"],
        message: "storageKey 확장자와 MIME 타입이 일치하지 않습니다.",
      });
    }
  });

/** Presigned URL 발급 요청 */
export const mediaPresignRequestSchema = mediaFileMetadataSchema;

/** Media 서비스 등록 요청 */
export const mediaRegisterRequestSchema = z
  .object({
    files: z.array(mediaRegisterFileSchema).min(1).max(10),
  })
  .superRefine((request, context) => {
    const storageKeys = request.files.map((file) => file.storageKey);
    const uniqueStorageKeys = new Set(storageKeys);

    if (uniqueStorageKeys.size !== storageKeys.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["files"],
        message: "같은 storageKey를 중복해서 보낼 수 없습니다.",
      });
    }
  });

export type MediaFileMetadata = z.infer<typeof mediaFileMetadataSchema>;
export type MediaRegisterFile = z.infer<typeof mediaRegisterFileSchema>;
export type MediaPresignRequest = z.infer<typeof mediaPresignRequestSchema>;
export type MediaRegisterRequest = z.infer<typeof mediaRegisterRequestSchema>;
