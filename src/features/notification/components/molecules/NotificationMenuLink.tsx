"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnreadNotificationCount } from "@/features/notification/hooks/useUnreadNotificationCount";

const NOTIFICATIONS_HREF = "/mypage/notifications";

/** 휴대폰 메뉴 '내 메뉴' 줄의 알림 항목: 종 아이콘 + 안 읽은 수, 누르면 전체 알림 화면으로 갑니다. */
export default function NotificationMenuLink() {
  const pathname = usePathname();
  const { unreadCount } = useUnreadNotificationCount();
  const isCurrent = pathname === NOTIFICATIONS_HREF;

  return (
    <Link
      href={NOTIFICATIONS_HREF}
      aria-current={isCurrent ? "page" : undefined}
      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-subtle active:bg-subtle text-primary ${isCurrent ? "underline underline-offset-4" : ""}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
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
