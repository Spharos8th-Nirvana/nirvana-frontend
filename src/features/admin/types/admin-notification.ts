/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-notification.ts
 * 화면: 관리자 알림 관리 (템플릿 · 발송 내역 · 템플릿 수정)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 알림 화면이 주고받는 값의 모양과, 화면에 보일 한글 이름표를 한곳에 둡니다.
 * - 기준은 DDL notificationTemplates, notificationDeliveries 입니다.
 *   (nirvana_all.sql 의 nirvana_notification)
 *
 * [DDL 에 있는 것]
 * - 템플릿: typeCode, channel(IN_APP·EMAIL·SMS), title, content, active, updatedAt
 * - 발송: createdAt, receiverUuid, maskedAddress, channel, status, failureReason, sentAt
 * - 채널에 WEB_PUSH(웹 푸시)는 없습니다. DDL 주석 "WEB_PUSH는 후순위 (NTF-054)"
 * - 발송 상태: PENDING, SUCCESS, FAILED, SKIPPED
 *
 * [DDL 에 없어서 정하지 않은 것]
 * - typeCode 목록(예약 확정 등)은 VARCHAR(50) 주석 "알림 유형 코드" 뿐이고 값 목록이 없습니다.
 *   화면의 유형 글자는 Figma 13 예시입니다. 코드 목록은 팀 확인 필요.
 * - 치환 값({예약자} 등)은 Figma 13-1 에만 있고 표 칸이 없습니다. 내용 글자에 넣는 버튼으로만 둡니다.
 */

// 발송 채널 (DDL ENUM). 웹 푸시는 넣지 않습니다.
export type AdminNotificationChannel = "IN_APP" | "EMAIL" | "SMS";

// 채널 → 화면 글자. 앱 알림 = IN_APP (알림함). Figma 예시는 "이메일·문자·웹 푸시" 라 앱 알림은 팀 확인 필요.
export const adminNotificationChannelLabels: Record<AdminNotificationChannel, string> = {
  IN_APP: "앱 알림",
  EMAIL: "이메일",
  SMS: "문자",
};

// 템플릿 한 줄
export type AdminNotificationTemplate = Readonly<{
  id: string;
  typeCode: string;
  channel: AdminNotificationChannel;
  title: string;
  content: string;
  active: boolean;
  updatedAt: string;
}>;

// 발송 상태 (DDL ENUM)
export type AdminNotificationDeliveryStatus = "PENDING" | "SUCCESS" | "FAILED" | "SKIPPED";

// 상태 → 화면 글자. 건너뜀 = SKIPPED (템플릿 없음·비활성, NTF-035). Figma 표 예시는 성공·실패·대기만 있음.
export const adminNotificationStatusLabels: Record<AdminNotificationDeliveryStatus, string> = {
  PENDING: "대기",
  SUCCESS: "성공",
  FAILED: "실패",
  SKIPPED: "건너뜀",
};

// 발송 한 줄. receiverLabel 은 수신자 UUID 일부(임시). 실제 UUID 는 화면에 그대로 두지 않습니다.
export type AdminNotificationDelivery = Readonly<{
  id: string;
  createdAt: string;
  receiverLabel: string;
  channel: AdminNotificationChannel;
  status: AdminNotificationDeliveryStatus;
  failureReason: string | null;
  sentAt: string | null;
}>;

// 템플릿 수정 칸의 입력값. channel 이 "" 이면 아직 고르지 않은 등록 화면.
export type AdminNotificationFormValues = Readonly<{
  typeCode: string;
  channel: AdminNotificationChannel | "";
  title: string;
  content: string;
  active: boolean;
}>;

// Figma 13-1 "치환 값 (눌러서 삽입)". DDL 칸이 아니라 내용 글자에 붙이는 예시 글자입니다.
export const adminNotificationPlaceholders = [
  "{예약자}",
  "{프로그램명}",
  "{사찰명}",
  "{체험일}",
  "{결제 금액}",
  "{입금 기한}",
] as const;
