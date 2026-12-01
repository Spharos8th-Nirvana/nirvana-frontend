/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/notifications/[id]/edit/page.tsx
 * 화면: 알림 템플릿 수정 (주소 /admin/notifications/템플릿번호/edit)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 목록 [수정] 이 새 탭으로 여는 화면입니다. 임시 데이터에서 id 를 찾습니다.
 * - 없는 번호는 404 입니다.
 *
 * [Server Component]
 * - 'use client' 없음. Next.js 16 의 params 는 Promise 라 await 합니다.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
import { AdminNotificationEditorTemplate } from "@/features/admin/components/templates/AdminNotificationEditorTemplate";
import { adminNotificationTemplates } from "@/features/admin/data/admin-notifications";

export const metadata: Metadata = {
  title: "알림 템플릿 수정",
};

type AdminNotificationEditPageProps = Readonly<{
  params: Promise<{ id: string }>;
}>;

export default async function AdminNotificationEditPage({
  params,
}: AdminNotificationEditPageProps) {
  const { id } = await params;
  const template = adminNotificationTemplates.find((item) => item.id === id);
  if (template === undefined) notFound();

  return (
    <main className="flex flex-col gap-6 p-8">
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/admin" },
          { label: "알림 관리", href: "/admin/notifications" },
          { label: "템플릿 수정" },
        ]}
      />
      <h1 className="text-display-30 font-bold text-ink">알림 템플릿 수정</h1>
      <AdminNotificationEditorTemplate template={template} />
    </main>
  );
}
