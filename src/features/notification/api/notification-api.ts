import "server-only";

import { serverApiData, type ApiResponse } from "@/lib/api/api-response";
import { serverApiRequest } from "@/lib/api/server-api-client";
import type {
  NotificationItem,
  NotificationPage,
} from "@/features/notification/types/notification";

/**
 * 알림 API (notification 서비스, 로그인 필요). 로그인 토큰은 serverApiRequest가 붙입니다.
 * 백엔드가 받는 사람 본인의 알림만 돌려주고 고칩니다.
 */

/** 알림 목록 한 번에 보여 줄 개수 */
export const NOTIFICATION_PAGE_SIZE = 20;

/** 내 알림 목록 (최신순). page는 0부터 */
export async function getMyNotifications(
  page: number,
  size: number = NOTIFICATION_PAGE_SIZE,
): Promise<NotificationPage> {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  return serverApiData<NotificationPage>(`/api/v1/notifications?${query.toString()}`);
}

/** 안 읽은 알림 수 */
export async function getUnreadNotificationCount(): Promise<number> {
  const data = await serverApiData<{ unreadCount: number }>("/api/v1/notifications/unread-count");
  return data.unreadCount;
}

/** 알림 하나 읽음 (이미 읽었어도 성공). 읽은 알림을 돌려줍니다. */
export async function readNotification(notificationUuid: string): Promise<NotificationItem> {
  const body = await serverApiRequest<ApiResponse<NotificationItem>>(
    `/api/v1/notifications/${encodeURIComponent(notificationUuid)}/read`,
    { method: "PATCH" },
  );
  if (!body.data) {
    throw new Error("Notification read returned no data.");
  }
  return body.data;
}

/** 모든 알림 읽음 */
export async function readAllNotifications(): Promise<void> {
  await serverApiRequest<ApiResponse<unknown>>("/api/v1/notifications/read-all", {
    method: "PATCH",
  });
}
