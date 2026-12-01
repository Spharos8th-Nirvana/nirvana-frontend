/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/notifications/new/page.tsx
 * 화면: 알림 템플릿 등록 (주소 /admin/notifications/new, 새 탭)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 목록의 [+ 템플릿 추가] 가 여는 빈 입력 화면입니다. (Figma 13-1)
 * - 저장은 하지 않습니다.
 *
 * [Server Component]
 * - 'use client' 없음.
 */

import type { Metadata } from "next";
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
import { AdminNotificationEditorTemplate } from "@/features/admin/components/templates/AdminNotificationEditorTemplate";

export const metadata: Metadata = {
  title: "알림 템플릿 등록",
};

export default function AdminNotificationNewPage() {
  return (
    <main className="flex flex-col gap-6 p-8">
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/admin" },
          { label: "알림 관리", href: "/admin/notifications" },
          { label: "템플릿 등록" },
        ]}
      />
      <h1 className="text-display-30 font-bold text-ink">알림 템플릿 수정</h1>
      <AdminNotificationEditorTemplate />
    </main>
  );
}
