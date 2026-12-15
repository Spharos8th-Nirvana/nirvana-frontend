"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnreadNotificationCount } from "@/features/notification/hooks/useUnreadNotificationCount";

const NOTIFICATIONS_HREF = "/mypage/notifications";

/** 휴대폰 메뉴 안 '알림' 항목: 안 읽은 수를 옆에 보여 주고, 누르면 전체 알림 화면으로 갑니다. */
export default function NotificationMenuLink() {
  const pathname = usePathname();
  const { unreadCount } = useUnreadNotificationCount();
  const isCurrent = pathname === NOTIFICATIONS_HREF;

  return (
    <Link
      href={NOTIFICATIONS_HREF}
      aria-current={isCurrent ? "page" : undefined}
      className={`flex items-center gap-2 text-sm font-medium text-primary transition-all hover:font-bold ${isCurrent ? "underline underline-offset-4" : ""}`}
    >
      알림
      {unreadCount ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold leading-none text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
          <span className="sr-only">개 읽지 않음</span>
        </span>
      ) : null}
    </Link>
  );
}
