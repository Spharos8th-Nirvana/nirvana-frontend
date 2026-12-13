"use client";

import Link from "next/link";
import { useEditorImageUpload } from "@/features/media/hooks/useEditorImageUpload";
import RichTextEditor from "@/shared/components/editor/RichTextEditor";
import {
  buttonClassName,
  primaryButtonClassName,
  textButtonClassName,
} from "@/shared/components/ui/Button";
import { inputClassName } from "@/shared/components/ui/FormField";
import SelectField from "@/shared/components/ui/SelectField";
import { countCharacters } from "@/shared/utils/validate-user";
import {
  useCommunityPostForm,
  type CommunityPostEditTarget,
} from "@/features/community/hooks/useCommunityPostForm";
import type { CommunityCategory } from "@/features/community/types/community";
import { POST_TITLE_MAX_LENGTH } from "@/features/community/utils/validate-post";

type CommunityWriteTemplateProps = {
  categories: CommunityCategory[];
  /** 카테고리를 쓰는 게시판인지 (쓰면 꼭 골라야 함) */
  useCategory: boolean;
  /** 있으면 글 수정 화면: 원래 내용을 채우고 "수정 완료" 하나만 보여 줍니다. */
  editTarget?: CommunityPostEditTarget;
};

/** 보조 버튼 (취소, 임시저장) */
const secondaryButtonClassName = buttonClassName({ variant: "outline", size: "lg" });

/** 커뮤니티 글쓰기·수정: 카테고리 + 제목 + HTML 에디터 + 임시저장·등록 (수정은 수정 완료) */
export default function CommunityWriteTemplate({
  categories,
  useCategory,
  editTarget,
}: CommunityWriteTemplateProps) {
  const {
    values,
    errors,
    status,
    savingAs,
    submitError,
    categoryRef,
    titleRef,
    editorRef,
    setField,
    save,
  } = useCommunityPostForm(useCategory, editTarget);
  const isSaving = status === "saving";
  const isEdit = Boolean(editTarget);
  // 수정을 취소하면 원래 있던 곳으로 (공개 글은 상세, 임시저장 글은 내가 쓴 글)
  const cancelHref = !editTarget
    ? "/community"
    : editTarget.status === "PUBLISHED"
      ? `/community/${editTarget.postUuid}`
      : "/mypage/posts";
  // 목록으로: 임시저장 글은 마이페이지에서 열었으니 내가 쓴 글 목록, 그 밖에는 커뮤니티 목록
  const listHref = editTarget && editTarget.status !== "PUBLISHED" ? "/mypage/posts" : "/community";

  const { imageError, handleImageUpload } = useEditorImageUpload();

  if (status === "draft-saved") {
    return (
      <section aria-labelledby="community-draft-title" className="py-12 text-center">
        <p
          aria-hidden="true"
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-action text-2xl font-bold text-primary"
        >
          ✓
        </p>
        <h2 id="community-draft-title" className="mt-6 text-xl font-bold text-ink">
          임시저장했어요
        </h2>
        <p className="mt-2 text-sm text-muted">
          임시저장한 글은 나만 볼 수 있고, 커뮤니티 목록에는 보이지 않아요.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/community" className={secondaryButtonClassName}>
            커뮤니티 목록으로
          </Link>
          <Link href="/mypage/posts" className={primaryButtonClassName}>
            내가 쓴 글로
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      {/* 머리글: 작은 영문 머리글 → 브랜드 제목 → 설명, 오른쪽에 목록으로 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-primary">COMMUNITY</p>
          <h1 className="mt-3 font-section-title text-3xl font-normal text-primary md:text-4xl">
            {isEdit ? "글 수정" : "글쓰기"}
          </h1>
          <p className="mt-3 font-section-description text-sm text-muted">
            일상의 경험과 마음을 편하게 나눠 주세요.
          </p>
        </div>
        <Link href={listHref} className={textButtonClassName()}>
          목록으로
        </Link>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save("PUBLISHED");
        }}
        className="mt-10 space-y-8 rounded-3xl border border-border bg-surface p-6 shadow-[0_12px_40px_rgba(23,63,53,0.06)] md:p-12"
      >
        {useCategory && (
          <div>
            <label
              htmlFor="community-category"
              className="mb-2 block text-label-14 font-bold text-ink"
            >
              카테고리
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <SelectField
              ref={categoryRef}
              id="community-category"
              surface="subtle"
              value={values.categoryUuid}
              onChange={(event) => setField("categoryUuid", event.target.value)}
              aria-required="true"
              aria-invalid={Boolean(errors.categoryUuid)}
              aria-describedby={errors.categoryUuid ? "community-category-error" : undefined}
            >
              <option value="">카테고리를 골라 주세요</option>
              {categories.map((category) => (
                <option key={category.categoryUuid} value={category.categoryUuid}>
                  {category.name}
                </option>
              ))}
            </SelectField>
            {errors.categoryUuid && (
              <p id="community-category-error" role="alert" className="mt-2 text-xs text-error">
                {errors.categoryUuid}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="community-title" className="mb-2 block text-label-14 font-bold text-ink">
            제목
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={titleRef}
            id="community-title"
            type="text"
            value={values.title}
            onChange={(event) => setField("title", event.target.value)}
            maxLength={POST_TITLE_MAX_LENGTH}
            placeholder="제목을 입력해 주세요"
            aria-required="true"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "community-title-error" : "community-title-count"}
            className={inputClassName}
          />
          <div className="mt-2 flex justify-between gap-4 text-xs">
            {errors.title ? (
              <p id="community-title-error" role="alert" className="text-error">
                {errors.title}
              </p>
            ) : (
              <span />
            )}
            <span id="community-title-count" className="shrink-0 text-muted">
              {countCharacters(values.title)} / {POST_TITLE_MAX_LENGTH}
            </span>
          </div>
        </div>

        <div>
          <p id="community-content-label" className="mb-2 text-label-14 font-bold text-ink">
            내용
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </p>
          <RichTextEditor
            ref={editorRef}
            id="community-content"
            labelId="community-content-label"
            invalid={Boolean(errors.content)}
            describedBy={errors.content ? "community-content-error" : "community-content-hint"}
            onImageUpload={handleImageUpload}
            initialContent={editTarget?.initialValues.content}
            onChange={(html) => setField("content", html)}
          />
          {errors.content ? (
            <p id="community-content-error" role="alert" className="mt-2 text-xs text-error">
              {errors.content}
            </p>
          ) : (
            <p id="community-content-hint" className="mt-2 text-xs text-muted">
              JPG, PNG, WebP 이미지를 넣을 수 있어요. 임시저장한 글은 마이페이지 내가 쓴 글에서 볼
              수 있어요.
            </p>
          )}

          {imageError && (
            <p role="alert" className="mt-2 text-xs text-error">
              {imageError}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className="text-sm text-error">
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Link href={cancelHref} className={secondaryButtonClassName}>
            취소
          </Link>
          {isEdit ? (
            <button
              type="submit"
              disabled={isSaving}
              className={`${primaryButtonClassName} sm:px-9`}
            >
              {isSaving ? "저장 중…" : "수정 완료"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void save("DRAFT")}
                disabled={isSaving}
                className={secondaryButtonClassName}
              >
                {savingAs === "DRAFT" ? "저장 중…" : "임시저장"}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className={`${primaryButtonClassName} sm:px-9`}
              >
                {savingAs === "PUBLISHED" ? "등록 중…" : "등록"}
              </button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
