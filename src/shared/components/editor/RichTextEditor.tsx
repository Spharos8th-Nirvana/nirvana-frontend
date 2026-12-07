"use client";

import { useEffect, useImperativeHandle, type Ref } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import RichTextEditorToolbar, {
  RichTextEditorLinkBar,
} from "@/shared/components/editor/RichTextEditorToolbar";

/** 에디터가 바깥(입력 폼)에 열어 두는 기능. 오류가 났을 때 에디터로 포커스를 옮깁니다. */
export type RichTextEditorHandle = {
  focus: () => void;
};

export type RichTextEditorImageUpload = (file: File) => Promise<string | null>;

type RichTextEditorProps = {
  id: string;
  labelId: string;
  invalid?: boolean;
  describedBy?: string;
  /** 업로드 기능이 없는 화면에서 사진 버튼 자리를 보여 줄지 */
  showImagePlaceholder?: boolean;
  /** 이미지 업로드 후 mediaUrl을 돌려줍니다. */
  onImageUpload?: RichTextEditorImageUpload;
  /** 처음 보여 줄 HTML (글 수정 화면). 처음 한 번만 쓰고, 이후 바뀌어도 다시 넣지 않습니다. */
  initialContent?: string;
  onChange: (html: string) => void;
  ref?: Ref<RichTextEditorHandle>;
};

/**
 * 글 내용 HTML 에디터 (Tiptap). 후기 작성과 커뮤니티 글쓰기에서 함께 씁니다.
 * 쓴 내용은 HTML(editor.getHTML())로 바깥에 알립니다. 최종 HTML 정제는 Backend가 합니다.
 */
export default function RichTextEditor({
  id,
  labelId,
  invalid = false,
  describedBy,
  showImagePlaceholder = false,
  onImageUpload,
  initialContent,
  onChange,
  ref,
}: RichTextEditorProps) {
  const editor = useEditor({
    content: initialContent,
    extensions: [
      StarterKit.configure({
        heading: { levels: [3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          protocols: ["http", "https"],
        },
      }),
      Image.configure({
        allowBase64: false,
        inline: false,
      }),
    ],
    // Next.js에서는 서버에서 미리 그리지 않고 브라우저에서 에디터를 만듭니다. (화면 불일치 오류 방지)
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        // 에디터 안의 글 모양. Tailwind 기본값이 목록·제목 모양을 지우므로 여기서 다시 줍니다.
        // 처음에는 min-h-96, 글이 길어지면 늘어나다가 화면 높이의 70%에서 멈추고 안에서 스크롤합니다.
        // 아래 pb-14는 "연결된 주소" 줄이 덮을 자리입니다. 사진은 칸 너비를 넘지 않고 높이도 줄여 보여 줍니다.
        class:
          "min-h-96 max-h-[70vh] overflow-y-auto [&_img]:my-3 [&_img]:h-auto [&_img]:max-h-80 [&_img]:max-w-full [&_img]:rounded-lg [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-primary px-4 pt-3.5 pb-14 text-body-15 text-ink outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-sage-03 [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-lg [&_h3]:font-bold [&_li]:my-0.5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-6",
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML());
    },
  });

  // 오류 상태가 바뀔 때마다 화면 읽기 프로그램용 속성(aria-invalid, aria-describedby)을 갱신합니다.
  // (editorProps는 에디터를 만들 때 한 번만 적용되기 때문입니다.)
  useEffect(() => {
    if (!editor) {
      return;
    }

    const dom = editor.view.dom;
    dom.setAttribute("aria-invalid", String(invalid));
    if (describedBy) {
      dom.setAttribute("aria-describedby", describedBy);
    } else {
      dom.removeAttribute("aria-describedby");
    }
  }, [editor, invalid, describedBy]);

  useImperativeHandle(ref, () => ({
    focus: () => editor?.commands.focus(),
  }));

  return (
    <div
      className={`overflow-hidden rounded-md border bg-background transition-colors focus-within:border-primary ${
        invalid ? "border-error" : "border-border"
      }`}
    >
      {editor ? (
        <>
          <RichTextEditorToolbar
            editor={editor}
            showImagePlaceholder={showImagePlaceholder}
            onImageUpload={onImageUpload}
          />
          <div className="relative">
            <EditorContent editor={editor} />
            <RichTextEditorLinkBar editor={editor} />
          </div>
        </>
      ) : (
        // 브라우저에서 에디터가 준비되기 전까지 같은 높이의 자리를 둡니다.
        <div className="h-[432px]" aria-hidden="true" />
      )}
    </div>
  );
}
