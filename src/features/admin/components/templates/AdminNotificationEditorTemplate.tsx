/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNotificationEditorTemplate.tsx
 * 화면: 알림 템플릿 등록·수정 (입력값을 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - template 을 안 받으면 등록(빈 칸, 버튼 "저장"), 받으면 수정(값이 채워짐)입니다.
 * - [미리보기] 는 아래 카드를 열고 닫습니다.
 * - [저장] 은 비어 있으면 빨간 안내, 다 채우면 "저장되지 않습니다" 안내만 합니다.
 * - [취소] 는 알림 관리 목록으로 갑니다.
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다.
 */

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AdminNotificationEditorFields } from "@/features/admin/components/organisms/AdminNotificationEditorFields";
import {
  adminNotificationChannelLabels,
  type AdminNotificationFormValues,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";

type AdminNotificationEditorTemplateProps = Readonly<{
  template?: AdminNotificationTemplate;
}>;

type EditorMessage = Readonly<{ kind: "error" | "info"; text: string }>;

const emptyValues: AdminNotificationFormValues = {
  typeCode: "",
  channel: "",
  title: "",
  content: "",
  active: true,
};

function createInitialValues(template?: AdminNotificationTemplate): AdminNotificationFormValues {
  if (template === undefined) return emptyValues;
  return {
    typeCode: template.typeCode,
    channel: template.channel,
    title: template.title,
    content: template.content,
    active: template.active,
  };
}

export function AdminNotificationEditorTemplate({
  template,
}: AdminNotificationEditorTemplateProps) {
  const [values, setValues] = useState(() => createInitialValues(template));
  const [previewOpen, setPreviewOpen] = useState(false);
  const [message, setMessage] = useState<EditorMessage | null>(null);

  function handleChange(patch: Partial<AdminNotificationFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      values.typeCode.trim() === "" ||
      values.channel === "" ||
      values.title.trim() === "" ||
      values.content.trim() === ""
    ) {
      setMessage({ kind: "error", text: "알림 유형, 발송 채널, 제목, 내용을 모두 입력해 주세요." });
      return;
    }
    setMessage({
      kind: "info",
      text: "아직 저장되지 않습니다. 서버 저장은 API 가 정해진 뒤에 연결합니다.",
    });
  }

  const channelLabel =
    values.channel === "" ? "채널 미선택" : adminNotificationChannelLabels[values.channel];

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6"
    >
      <AdminNotificationEditorFields values={values} onChange={handleChange} />

      {message !== null && (
        <p
          className={
            message.kind === "error" ? "text-label-13 text-error" : "text-label-13 text-muted"
          }
          role="status"
        >
          {message.text}
        </p>
      )}

      {previewOpen && (
        <section aria-label="미리보기" className="rounded-xl border border-border bg-subtle p-5">
          <p className="text-label-12 text-muted">
            {values.typeCode.trim() === "" ? "유형 없음" : values.typeCode} · {channelLabel} ·{" "}
            {values.active ? "사용" : "미사용"}
          </p>
          <h2 className="mt-2 text-body-15 font-bold text-ink">
            {values.title.trim() === "" ? "제목 없음" : values.title}
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-label-14 text-ink">
            {values.content.trim() === "" ? "내용 없음" : values.content}
          </p>
        </section>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => setPreviewOpen((open) => !open)}
          className="rounded-md border border-border px-4 py-2 text-label-14 text-ink hover:bg-subtle"
        >
          미리보기
        </button>
        <Link
          href="/admin/notifications"
          className="rounded-md border border-border px-4 py-2 text-label-14 text-ink hover:bg-subtle"
        >
          취소
        </Link>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-label-14 font-bold text-white hover:bg-primary-hover"
        >
          저장
        </button>
      </div>
    </form>
  );
}
