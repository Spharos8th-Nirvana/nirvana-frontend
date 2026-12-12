"use client";

import Link from "next/link";
import { useEditorImageUpload } from "@/features/media/hooks/useEditorImageUpload";
import { useReviewForm } from "@/features/review/hooks/useReviewForm";
import type {
  ReviewEditTarget,
  ReviewEligibility,
  ReviewWriteFrom,
} from "@/features/review/types/review";
import { getReviewBackLink } from "@/features/review/utils/review-navigation";
import { countCharacters, REVIEW_TITLE_MAX_LENGTH } from "@/features/review/utils/validate-review";
import RichTextEditor from "@/shared/components/editor/RichTextEditor";
import { primaryButtonClassName } from "@/shared/components/ui/Button";
import { inputClassName } from "@/shared/components/ui/FormField";

/**
 * create: 새 후기 쓰기. from(어디서 들어왔는지)으로 뒤로 가기·취소가 돌아갈 곳을 정합니다.
 * edit: 내 후기 수정. 뒤로 가기·취소는 후기 관리로 돌아갑니다.
 */
type ReviewWriteTemplateProps = (
  | { mode: "create"; eligibility: ReviewEligibility; from: ReviewWriteFrom }
  | { mode: "edit"; editTarget: ReviewEditTarget }
) & {
  /** 후기 게시판이 본문 사진을 받는지 (못 받으면 "사진 넣기 (준비 중)") */
  imageUploadEnabled: boolean;
};

const MANAGE_LINK = { href: "/mypage/reviews", label: "후기 관리로" };

/** 보조 버튼 (취소) */
const secondaryLinkClassName =
  "inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-4 font-bold text-ink-control transition-colors hover:border-primary hover:bg-subtle";

/** 후기 작성·수정 화면: (작성일 때) 체험 요약 + 제목 + HTML 에디터 + 등록 */
export default function ReviewWriteTemplate(props: ReviewWriteTemplateProps) {
  const isEdit = props.mode === "edit";
  const { imageError, handleImageUpload } = useEditorImageUpload();
  const actionLabel = isEdit ? "수정" : "등록";
  const {
    values,
    errors,
    status,
    submitError,
    titleRef,
    editorRef,
    setTitle,
    setContent,
    handleSubmit,
  } = useReviewForm(
    props.mode === "edit"
      ? { kind: "edit", ...props.editTarget }
      : { kind: "create", bookingUuid: props.eligibility.bookingUuid },
  );
  const backLink =
    props.mode === "edit"
      ? MANAGE_LINK
      : getReviewBackLink(props.from, props.eligibility.bookingUuid);

  if (status === "done") {
    return (
      <section aria-labelledby="review-done-title" className="py-12 text-center">
        <p
          aria-hidden="true"
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-action text-2xl font-bold text-primary"
        >
          ✓
        </p>
        <h2 id="review-done-title" className="mt-6 text-xl font-bold text-ink">
          후기를 {actionLabel}했어요
        </h2>
        {props.mode === "create" && (
          <p className="mt-2 text-sm text-muted">
            {props.eligibility.templeName} · {props.eligibility.programTitle}
          </p>
        )}
        <Link href={MANAGE_LINK.href} className={`${primaryButtonClassName} mt-8`}>
          {MANAGE_LINK.label}
        </Link>
      </section>
    );
  }

  return (
    <section>
      <Link href={backLink.href} className="text-label-13 text-muted hover:text-primary">
        ← {backLink.label}
      </Link>
      <h2 className="mt-2 text-xl font-bold text-ink">{isEdit ? "후기 수정" : "후기 작성"}</h2>

      {/* 후기를 쓸 체험 (수정 화면은 게시글 상세에 체험 이름이 없어 보이지 않음) */}
      {props.mode === "create" && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-default border border-border bg-surface p-5">
          <div>
            <p className="text-label-13 text-muted">{props.eligibility.templeName}</p>
            <p className="mt-1 font-bold text-ink">{props.eligibility.programTitle}</p>
          </div>
          <span className="shrink-0 rounded-full bg-sage-05 px-3 py-1 text-xs font-semibold text-sage-07">
            체험 완료
          </span>
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 space-y-6 rounded-default border border-border bg-surface p-5 md:p-7"
      >
        <div>
          <label htmlFor="review-title" className="mb-2 block text-label-14 font-bold text-ink">
            제목
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={titleRef}
            id="review-title"
            type="text"
            value={values.title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={REVIEW_TITLE_MAX_LENGTH}
            placeholder="체험을 한 줄로 남겨 주세요"
            aria-required="true"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "review-title-error" : "review-title-count"}
            className={inputClassName}
          />
          <div className="mt-2 flex justify-between gap-4 text-xs">
            {errors.title ? (
              <p id="review-title-error" role="alert" className="text-error">
                {errors.title}
              </p>
            ) : (
              <span />
            )}
            <span id="review-title-count" className="shrink-0 text-muted">
              {countCharacters(values.title)} / {REVIEW_TITLE_MAX_LENGTH}
            </span>
          </div>
        </div>

        <div>
          <p id="review-content-label" className="mb-2 text-label-14 font-bold text-ink">
            내용
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </p>
          <RichTextEditor
            ref={editorRef}
            id="review-content"
            labelId="review-content-label"
            invalid={Boolean(errors.content)}
            describedBy={errors.content ? "review-content-error" : "review-content-hint"}
            showImagePlaceholder={!props.imageUploadEnabled}
            onImageUpload={props.imageUploadEnabled ? handleImageUpload : undefined}
            initialContent={
              props.mode === "edit" ? props.editTarget.initialValues.content : undefined
            }
            onChange={setContent}
          />
          {errors.content ? (
            <p id="review-content-error" role="alert" className="mt-2 text-xs text-error">
              {errors.content}
            </p>
          ) : (
            <p id="review-content-hint" className="mt-2 text-xs text-muted">
              {props.imageUploadEnabled
                ? "사진은 JPG·PNG·WebP, 한 장에 10MB까지 넣을 수 있어요. 첫 번째 사진이 대표 사진이 돼요."
                : "사진 넣기는 준비 중이에요."}
            </p>
          )}
          {imageError && (
            <p role="alert" className="mt-2 text-xs text-error">
              {imageError}
            </p>
          )}
        </div>

        <p className="rounded-default bg-subtle px-4 py-3 text-label-13 text-sage-07">
          후기는 예약 한 건에 하나만 쓸 수 있어요. 삭제하면 다시 쓸 수 없어요.
        </p>

        {submitError && (
          <p role="alert" className="text-sm text-error">
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link href={backLink.href} className={secondaryLinkClassName}>
            취소
          </Link>
          <button
            type="submit"
            disabled={status === "submitting"}
            className={`${primaryButtonClassName} sm:px-9`}
          >
            {status === "submitting" ? `${actionLabel} 중…` : `후기 ${actionLabel}`}
          </button>
        </div>
      </form>
    </section>
  );
}
