"use client";

import { useEffect, useImperativeHandle, useState, type Ref } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import RichTextEditorToolbar, {
  RichTextEditorLinkBar,
} from "@/shared/components/editor/RichTextEditorToolbar";
import { pickAllowedImages } from "@/shared/utils/image-file";

/** 에디터가 바깥(입력 폼)에 열어 두는 기능. 오류가 났을 때 에디터로 포커스를 옮깁니다. */
export type RichTextEditorHandle = {
  focus: () => void;
};

type RichTextEditorProps = {
  id: string;
  labelId: string;
  invalid?: boolean;
  describedBy?: string;
  /** 툴바에 "사진 넣기 (준비 중)" 자리를 보일지 (onImageUpload가 없을 때만). */
  showImagePlaceholder?: boolean;
  /** 사진 한 장을 올리고 본문에 넣을 주소를 돌려주는 함수. 주면 사진 넣기 버튼이 켜집니다. */
  onImageUpload?: (file: File) => Promise<string>;
  /** 글 하나에 넣을 수 있는 사진 수 */
  maxImages?: number;
  /** 올리는 중인 사진 수가 바뀔 때 (0이 되기 전에는 저장하지 않게) */
  onUploadingChange?: (count: number) => void;
  onChange: (html: string) => void;
  ref?: Ref<RichTextEditorHandle>;
};

/**
 * 사진 노드. 올리는 중에는 uploadId로 표시해 두고(흐리게 보임), 끝나면 진짜 주소로 바꿉니다.
 * uploadId는 저장되는 HTML에 data-upload-id로만 잠깐 남고, 올리기가 끝나면 사라집니다.
 */
const EditorImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      uploadId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-upload-id"),
        renderHTML: (attributes) =>
          attributes.uploadId ? { "data-upload-id": attributes.uploadId } : {},
      },
    };
  },
});

/** 본문의 사진 수 */
function countImages(editor: Editor): number {
  let count = 0;
  editor.state.doc.descendants((node) => {
    if (node.type.name === "image") count += 1;
  });
  return count;
}

/** uploadId로 표시한 사진을 찾아 바꾸거나(주소) 지웁니다(null). */
function finishUpload(editor: Editor, uploadId: string, src: string | null) {
  const { state } = editor;
  let position: number | null = null;
  state.doc.descendants((node, pos) => {
    if (node.type.name === "image" && node.attrs.uploadId === uploadId) position = pos;
  });
  if (position === null) return; // 올리는 동안 사용자가 지운 경우

  const node = state.doc.nodeAt(position);
  if (!node) return;
  const tr =
    src === null
      ? state.tr.delete(position, position + node.nodeSize)
      : state.tr.setNodeMarkup(position, undefined, { ...node.attrs, src, uploadId: null });
  editor.view.dispatch(tr);
}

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
  maxImages = 50,
  onUploadingChange,
  onChange,
  ref,
}: RichTextEditorProps) {
  const [uploadingCount, setUploadingCount] = useState(0);
  const [imageError, setImageError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // 글에 필요한 서식만 남깁니다. 소제목은 한 단계(h3)만 씁니다.
        heading: { levels: [3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https"] },
      }),
      EditorImage.configure({ allowBase64: false }),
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
        // 높이를 고정(h-80)하고 넘치면 안에서 스크롤합니다. 아래 pb-14는 "연결된 주소" 줄이 덮을 자리입니다.
        // 사진: 올리는 중(data-upload-id)에는 흐리게 깜빡이고, 고른 사진은 테두리로 표시합니다.
        class:
          "h-80 overflow-y-auto px-4 pt-3.5 pb-14 text-body-15 text-ink outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-sage-03 [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-lg [&_h3]:font-bold [&_img]:my-2 [&_img]:max-h-80 [&_img]:rounded-md [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-primary [&_img[data-upload-id]]:animate-pulse [&_img[data-upload-id]]:opacity-50 [&_li]:my-0.5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-6",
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

  // 올리는 중인 사진 수를 바깥(입력 폼)에 알립니다.
  useEffect(() => {
    onUploadingChange?.(uploadingCount);
  }, [uploadingCount, onUploadingChange]);

  const changeUploading = (delta: number) => setUploadingCount((prev) => prev + delta);

  // 고른 사진을 검사하고, 흐린 미리보기를 먼저 넣은 뒤 하나씩 올립니다.
  const insertImages = (picked: File[]) => {
    if (!editor || !onImageUpload) return;

    const { files, error } = pickAllowedImages(picked, countImages(editor), maxImages);
    setImageError(error);

    for (const file of files) {
      const uploadId = crypto.randomUUID();
      const preview = URL.createObjectURL(file);
      // 지금 고른 것(방금 넣은 사진 등) 뒤에 넣습니다. 그냥 넣으면 고른 사진을 바꿔 버려요.
      editor
        .chain()
        .focus()
        .insertContentAt(editor.state.selection.to, {
          type: "image",
          attrs: { src: preview, alt: "", uploadId },
        })
        .run();
      changeUploading(1);

      onImageUpload(file)
        .then((src) => finishUpload(editor, uploadId, src))
        .catch(() => {
          finishUpload(editor, uploadId, null);
          setImageError("사진을 올리지 못했어요. 다시 넣어 주세요.");
        })
        .finally(() => {
          URL.revokeObjectURL(preview);
          changeUploading(-1);
        });
    }
  };

  return (
    <div>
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
              onPickImages={onImageUpload ? insertImages : undefined}
            />
            <div className="relative">
              <EditorContent editor={editor} />
              <RichTextEditorLinkBar editor={editor} />
            </div>
          </>
        ) : (
          // 브라우저에서 에디터가 준비되기 전까지 같은 높이의 자리를 둡니다.
          <div className="h-[368px]" aria-hidden="true" />
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {uploadingCount > 0 ? `사진 ${uploadingCount}장 올리는 중` : ""}
      </p>
      {(uploadingCount > 0 || imageError) && (
        <p className="mt-2 text-xs" role={imageError ? "alert" : undefined}>
          {uploadingCount > 0 && (
            <span className="mr-2 text-muted">사진 {uploadingCount}장 올리는 중…</span>
          )}
          {imageError && <span className="text-error">{imageError}</span>}
        </p>
      )}
    </div>
  );
}
