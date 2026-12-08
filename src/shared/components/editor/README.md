# Editor

여러 기능이 함께 쓰는 글 내용 HTML 에디터(Tiptap)입니다. 지금은 후기 작성과 커뮤니티 글쓰기에서 씁니다.

- `RichTextEditor`: 툴바 + 글 쓰는 칸. 쓴 내용은 `editor.getHTML()`로 `onChange`에 알립니다. 오류 칸 포커스용으로 `ref`(`RichTextEditorHandle.focus`)를 엽니다.
- `RichTextEditorToolbar`: 서식 버튼 묶음과, 링크에 커서를 두면 내용 칸 아래에 겹쳐 나타나는 "연결된 주소" 줄(`RichTextEditorLinkBar`)
- 패키지: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit` (버전 고정)
- 쓰는 서식: 굵게 · 기울임 · 밑줄 · 소제목(h3) · 목록 · 인용 · 링크(http·https만)
- 사진 넣기는 업로드 API가 정해질 때까지 없습니다. `showImagePlaceholder`를 주면 "사진 넣기 (준비 중)" 자리만 보입니다(후기).
- Next.js에서는 `immediatelyRender: false`로 브라우저에서만 에디터를 만듭니다.
- 에디터 HTML은 사용자를 돕는 화면일 뿐이고, HTML 정제와 최종 검증은 Backend가 합니다. 화면에 보여 줄 때는 서버에서 `lib/sanitize-html.ts`를 거칩니다.
- 에디터 HTML에서 글자만 꺼낼 때(빈 내용 검사, 미리보기)는 `shared/utils/html-text.ts`의 `getPlainText`를 씁니다.
