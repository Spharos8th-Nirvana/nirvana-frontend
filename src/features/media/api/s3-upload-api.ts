type UploadMediaToS3Input = {
  uploadUrl: string;
  file: File;
  mimeType: string;
};

/**
 * 브라우저에서 Presigned URL로 S3에 파일을 직접 업로드합니다.
 * AWS 인증정보나 로그인 토큰은 사용하지 않습니다.
 */
export async function uploadMediaToS3({
  uploadUrl,
  file,
  mimeType,
}: UploadMediaToS3Input): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": mimeType,
    },
    body: file,
  });

  if (!response.ok) {
    throw new Error("S3 파일 업로드에 실패했습니다.");
  }
}
