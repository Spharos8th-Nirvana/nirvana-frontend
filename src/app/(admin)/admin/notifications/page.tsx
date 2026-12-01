/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/notifications/page.tsx
 * 화면: 관리자 알림 관리 (브라우저 주소 /admin/notifications)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사이드바 "알림 관리" 화면입니다. 조립만 합니다.
 * - 탭 알림 템플릿(Figma 13) 과 발송 내역(Figma 14) 은 AdminNotificationsTemplate 안에 있습니다.
 * - 이 파일이 생기기 전에는 사이드바 메뉴가 404 였습니다.
 *
 * [Server Component]
 * - 'use client' 없음. 클릭은 묶음 부품 안에서만.
 */

import type { Metadata } from "next";
import { AdminNotificationsTemplate } from "@/features/admin/components/templates/AdminNotificationsTemplate";
import {
  adminNotificationDeliveries,
  adminNotificationTemplates,
} from "@/features/admin/data/admin-notifications";

export const metadata: Metadata = {
  title: "알림 관리",
};

const ruleNotes = [
  "알림 템플릿은 유형·채널마다 하나 (DB notificationTemplates, typeCode + channel 이 겹치면 안 됨)",
  "채널은 앱 알림·이메일·문자만 있습니다. 웹 푸시는 DDL 에 없어 만들지 않았습니다 (NTF-054, 후순위)",
  "알림 유형 이름(예약 확정 등)은 Figma 예시입니다. DDL 에는 코드 목록이 없습니다 — 팀 확인 필요",
  "Figma 예약 취소 줄은 웹 푸시라, 그 줄만 임시로 이메일에 두었습니다 — 팀 확인 필요",
  "QnA 답변 등록 줄은 QnA 표가 없어 만들지 않았습니다",
  "발송 내역은 조회만 합니다. 재발송 버튼은 Figma 메모대로 없습니다 (DB notificationDeliveries)",
  "사용 중지·저장은 화면 안에서만 바뀌고, 새로고침하면 임시 데이터로 돌아갑니다",
];

export default function AdminNotificationsPage() {
  return (
    <main className="flex flex-col gap-6 p-8">
      <h1 className="text-display-30 font-bold text-ink">알림 관리</h1>
      <AdminNotificationsTemplate
        templates={adminNotificationTemplates}
        deliveries={adminNotificationDeliveries}
      />
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
