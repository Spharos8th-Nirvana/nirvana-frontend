/** 알림을 눌렀을 때 열 대상 종류. targetUuid와 함께 옵니다. */
export type NotificationTargetType = "BOOKING" | "REFUND" | "TEMPLE" | "PROGRAM" | "POST";

/** 알림 한 건. GET /api/v1/notifications (제목·내용은 백엔드가 완성해서 줍니다) */
export type NotificationItem = {
  notificationUuid: string;
  /** 알림 종류 (예: BOOKING_CONFIRMED, POST_COMMENTED) */
  typeCode: string;
  title: string;
  content: string;
  targetType: NotificationTargetType | null;
  targetUuid: string | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
};

/** 알림 목록 한 페이지 (page는 0부터) */
export type NotificationPage = {
  content: NotificationItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

/** 알림을 열었을 때 갈 곳. 갈 곳을 찾지 못하면 href 없이 안내 문구만 */
export type OpenNotificationResult = { ok: true; href: string } | { ok: false; message: string };

/** 알림 숫자·목록을 다시 불러오라는 브라우저 이벤트 이름 (알림을 읽은 뒤에 보냄) */
export const NOTIFICATIONS_CHANGED_EVENT = "nirvana:notifications-changed";
