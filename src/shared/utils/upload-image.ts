/**
 * 에디터 사진 올리기 (임시 동작).
 * 실제 흐름(업로드 URL 발급 → S3 PUT → 파일 정보 저장 POST /api/v1/media)은
 * 로그인과 S3 권한이 준비되면 이 함수 안쪽만 바꿉니다. 돌려주는 값은 본문 img에 넣을 사진 주소입니다.
 *
 * 임시: 브라우저 안의 주소(blob:)를 돌려줘서 화면 확인만 됩니다. 이 주소로 글을 저장하면 서버가 사진을 지웁니다.
 * 시험용: 파일 이름에 "fail"이 들어가면 실패합니다.
 */
export async function uploadEditorImage(file: File): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 1200));

  if (file.name.toLowerCase().includes("fail")) {
    throw new Error("임시 업로드 실패");
  }

  return URL.createObjectURL(file);
}
