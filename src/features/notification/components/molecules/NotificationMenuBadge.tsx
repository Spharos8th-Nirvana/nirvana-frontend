"use client";

import { useUnreadNotificationCount } from "@/features/notification/hooks/useUnreadNotificationCount";

/** 휴대폰 메뉴(☰) 아이콘의 오른쪽 위 모서리에 겹쳐 붙는 안 읽은 알림 수. 없으면 아무것도 그리지 않습니다. */
export default function NotificationMenuBadge() {
  const { unreadCount } = useUnreadNotificationCount();
  if (!unreadCount) return null;

  return (
    <span
      aria-hidden="true"
      className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-[1.5px] ring-white"
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  );
}
