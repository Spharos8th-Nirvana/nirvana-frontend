"use client";

import { useRef, useState, type FormEvent } from "react";
import { createReviewAction, updateReviewAction } from "@/actions/review";
import type { RichTextEditorHandle } from "@/shared/components/editor/RichTextEditor";
import type {
  ReviewEditTarget,
  ReviewFormErrors,
  ReviewFormValues,
} from "@/features/review/types/review";
import { validateReview } from "@/features/review/utils/validate-review";

type SubmitStatus = "idle" | "submitting" | "done";

/** 새 후기 쓰기(예약 UUID) 또는 내 후기 수정 */
export type ReviewFormTarget =
  { kind: "create"; bookingUuid: string } | ({ kind: "edit" } & ReviewEditTarget);

/** 후기 작성·수정 입력 상태, 화면 검사, 등록·수정 요청을 관리합니다. */
export function useReviewForm(target: ReviewFormTarget) {
  const [values, setValues] = useState<ReviewFormValues>(
    target.kind === "edit" ? target.initialValues : { title: "", content: "" },
  );
  const [errors, setErrors] = useState<ReviewFormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState<string>();

  const titleRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<RichTextEditorHandle>(null);

  const setTitle = (title: string) => {
    setValues((prev) => ({ ...prev, title }));
    setErrors((prev) => ({ ...prev, title: undefined }));
  };

  const setContent = (content: string) => {
    setValues((prev) => ({ ...prev, content }));
    setErrors((prev) => ({ ...prev, content: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") {
      return;
    }

    const nextErrors = validateReview(values);
    setErrors(nextErrors);
    setSubmitError(undefined);

    // 첫 번째 오류 칸으로 포커스를 옮깁니다.
    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.content) {
      editorRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const input = { title: values.title.trim(), content: values.content };
    try {
      const result =
        target.kind === "edit"
          ? await updateReviewAction(target.postUuid, input)
          : await createReviewAction({ ...input, bookingUuid: target.bookingUuid });

      if (result.ok) {
        setStatus("done");
        return;
      }
      setSubmitError(result.message);
    } catch {
      // 서버에 닿지 못한 경우 (네트워크 끊김 등)
      setSubmitError(
        `후기를 ${target.kind === "edit" ? "수정" : "등록"}하지 못했어요. 잠시 후 다시 시도해 주세요.`,
      );
    }
    setStatus("idle");
  };

  return {
    values,
    errors,
    status,
    submitError,
    titleRef,
    editorRef,
    setTitle,
    setContent,
    handleSubmit,
  };
}
