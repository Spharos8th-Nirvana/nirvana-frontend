"use client";

import Link from "next/link";
import NotificationRow from "@/features/notification/components/molecules/NotificationRow";
import { useNotificationActions } from "@/features/notification/hooks/useNotificationActions";
import type { NotificationItem } from "@/features/notification/types/notification";

type NotificationListProps = {
  notifications: NotificationItem[];
  /** 지금 페이지 (1부터) */
  page: number;
  totalPages: number;
  hasUnread: boolean;
};

function pageHref(page: number) {
  return page <= 1 ? "/mypage/notifications" : `/mypage/notifications?page=${page}`;
}

/** 마이페이지 알림 전체 목록: 누르면 읽음 처리 후 해당 화면으로, 모두 읽음, 이전·다음 */
export default function NotificationList({
  notifications,
  page,
  totalPages,
  hasUnread,
}: NotificationListProps) {
  const { open, readAll, message, openingUuid, isPending } = useNotificationActions();

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">알림</h2>
        {hasUnread && (
          <button
            type="button"
            onClick={readAll}
            disabled={isPending}
            className="cursor-pointer text-sm text-muted underline-offset-4 hover:text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            모두 읽음
          </button>
        )}
      </div>

      {message && (
        <p role="alert" className="mt-4 rounded-xl bg-subtle px-4 py-3 text-sm text-muted">
          {message}
        </p>
      )}

      {notifications.length === 0 ? (
        <div className="mt-6 rounded-default border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-muted">아직 받은 알림이 없어요.</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-default border border-border bg-surface">
          {notifications.map((notification) => (
            <li key={notification.notificationUuid}>
              <NotificationRow
                notification={notification}
                onOpen={open}
                disabled={isPending}
                busy={openingUuid === notification.notificationUuid}
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="알림 페이지"
          className="mt-6 flex items-center justify-center gap-4 text-sm"
        >
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className="text-primary underline-offset-4 hover:underline"
            >
              이전
            </Link>
          ) : (
            <span className="text-muted/50">이전</span>
          )}
          <span className="tabular-nums text-muted">
            {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={pageHref(page + 1)}
              className="text-primary underline-offset-4 hover:underline"
            >
              다음
            </Link>
          ) : (
            <span className="text-muted/50">다음</span>
          )}
        </nav>
      )}
    </section>
  );
}
