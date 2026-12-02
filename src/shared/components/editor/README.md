# Editor

여러 기능이 함께 쓰는 글 내용 HTML 에디터(Tiptap)입니다. 지금은 후기 작성과 커뮤니티 글쓰기에서 씁니다.

- `RichTextEditor`: 툴바 + 글 쓰는 칸. 쓴 내용은 `editor.getHTML()`로 `onChange`에 알립니다. 오류 칸 포커스용으로 `ref`(`RichTextEditorHandle.focus`)를 엽니다.
- `RichTextEditorToolbar`: 서식 버튼 묶음과, 링크에 커서를 두면 내용 칸 아래에 겹쳐 나타나는 "연결된 주소" 줄(`RichTextEditorLinkBar`)
- 패키지: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit` (버전 고정)
- 쓰는 서식: 굵게 · 기울임 · 밑줄 · 소제목(h3) · 목록 · 인용 · 링크(http·https만)
- 사진 넣기: `onImageUpload`(사진 한 장을 올리고 주소를 돌려주는 함수)를 주면 사진 버튼이 켜집니다(커뮤니티). 안 주고 `showImagePlaceholder`만 주면 "사진 넣기 (준비 중)" 자리만 보입니다(후기).
  - 고른 사진은 `shared/utils/image-file.ts` 규칙으로 검사합니다: jpg·png·webp, 한 장 10MB, 한 번에 10장, 글 하나 `maxImages`장
  - 고르면 흐린 미리보기를 먼저 넣고(`data-upload-id`), 올리기가 끝나면 받은 주소로 바꿉니다. 실패하면 그 사진만 빼고 문구를 보입니다
  - 올리는 중인 사진 수를 `onUploadingChange`로 알려 줍니다. 0이 되기 전에는 저장하지 않게 합니다(미리보기 주소는 임시라서)
  - 사진 노드는 `@tiptap/extension-image`(버전 고정)
- 올리기 함수 `shared/utils/upload-image.ts`의 `uploadEditorImage`는 **임시 동작**입니다. 1.2초 뒤 브라우저 안 주소(blob:)를 돌려줘서 화면 확인만 됩니다(파일 이름에 `fail`이 있으면 실패). 실제 흐름(업로드 URL 발급 → S3 PUT → `POST /api/v1/media`)은 로그인과 S3 권한이 준비되면 이 함수 안쪽만 바꿉니다
- Next.js에서는 `immediatelyRender: false`로 브라우저에서만 에디터를 만듭니다.
- 에디터 HTML은 사용자를 돕는 화면일 뿐이고, HTML 정제와 최종 검증은 Backend가 합니다. 화면에 보여 줄 때는 서버에서 `lib/sanitize-html.ts`를 거칩니다.
- 에디터 HTML에서 글자만 꺼낼 때(빈 내용 검사, 미리보기)는 `shared/utils/html-text.ts`의 `getPlainText`를 씁니다.
