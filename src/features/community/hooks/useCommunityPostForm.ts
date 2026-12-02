"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createCommunityPostAction } from "@/actions/community-post";
import type { RichTextEditorHandle } from "@/shared/components/editor/RichTextEditor";
import type { CommunityPostStatus } from "@/features/community/types/community";
import {
  validateCommunityPost,
  type CommunityPostFormErrors,
  type CommunityPostFormValues,
} from "@/features/community/utils/validate-post";

/** idle: 쓰는 중 / saving: 저장 중 / draft-saved: 임시저장 끝 */
type FormStatus = "idle" | "saving" | "draft-saved";

/**
 * 커뮤니티 글쓰기 입력 상태, 화면 검사, 저장 요청을 관리합니다.
 * 바로 공개하면 그 글 상세로 이동하고, 임시저장하면 완료 화면을 보여 줍니다.
 */
export function useCommunityPostForm(categoryRequired: boolean) {
  const router = useRouter();
  const [values, setValues] = useState<CommunityPostFormValues>({
    categoryUuid: "",
    title: "",
    content: "",
  });
  const [errors, setErrors] = useState<CommunityPostFormErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  // 지금 저장 중인 방식 (버튼 글자를 "저장 중…"으로 바꿀 때 씀)
  const [savingAs, setSavingAs] = useState<CommunityPostStatus | null>(null);
  const [submitError, setSubmitError] = useState<string>();
  // 에디터에서 올리는 중인 사진 수. 0이 되기 전에는 저장하지 않습니다. (올리는 중인 사진 주소는 임시라서)
  const [uploadingCount, setUploadingCount] = useState(0);

  const categoryRef = useRef<HTMLSelectElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<RichTextEditorHandle>(null);

  const setField = (field: keyof CommunityPostFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const save = async (postStatus: CommunityPostStatus) => {
    if (status === "saving") {
      return;
    }
    if (uploadingCount > 0) {
      setSubmitError("사진을 다 올린 뒤에 저장해 주세요.");
      return;
    }

    const nextErrors = validateCommunityPost(values, categoryRequired);
    setErrors(nextErrors);
    setSubmitError(undefined);

    // 첫 번째 오류 칸으로 포커스를 옮깁니다. (화면 위에서부터)
    if (nextErrors.categoryUuid) {
      categoryRef.current?.focus();
      return;
    }
    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.content) {
      editorRef.current?.focus();
      return;
    }

    setStatus("saving");
    setSavingAs(postStatus);
    const result = await createCommunityPostAction({
      title: values.title.trim(),
      content: values.content,
      categoryUuid: values.categoryUuid || undefined,
      status: postStatus,
    });
    setSavingAs(null);

    if (!result.ok) {
      setStatus("idle");
      setSubmitError(result.message);
      return;
    }

    if (result.status === "PUBLISHED") {
      router.push(`/community/${result.postUuid}`);
      return;
    }
    setStatus("draft-saved");
  };

  return {
    values,
    errors,
    status,
    savingAs,
    submitError,
    categoryRef,
    titleRef,
    editorRef,
    uploadingCount,
    setUploadingCount,
    setField,
    save,
  };
}
