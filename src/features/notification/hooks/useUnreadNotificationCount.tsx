"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getUnreadNotificationCountAction } from "@/actions/notification";
import { NOTIFICATIONS_CHANGED_EVENT } from "@/features/notification/types/notification";

type NotificationCountContextValue = {
  /** 안 읽은 알림 수. 아직 모르거나 불러오지 못했으면 null */
  unreadCount: number | null;
  reload: () => void;
};

const NotificationCountContext = createContext<NotificationCountContextValue>({
  unreadCount: null,
  reload: () => {},
});

type NotificationCountProviderProps = {
  /** 로그인했을 때만 숫자를 불러옵니다. */
  enabled: boolean;
  children: ReactNode;
};

/**
 * 안 읽은 알림 수를 한 곳에서 불러와 나눠 씁니다.
 * 넓은 화면의 알림 버튼, 휴대폰 메뉴(☰) 위 숫자, 휴대폰 메뉴 안 '알림'이 같은 숫자를 보여 주고,
 * 서버에는 한 번만 묻습니다. 페이지를 옮기거나 알림을 읽으면 다시 불러옵니다. (실시간은 아님)
 */
export function NotificationCountProvider({ enabled, children }: NotificationCountProviderProps) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  const reload = useCallback(() => {
    if (!enabled) return;
    void getUnreadNotificationCountAction().then(setUnreadCount);
  }, [enabled]);

  // 페이지를 옮길 때마다 숫자를 다시 불러옵니다.
  useEffect(() => {
    reload();
  }, [reload, pathname]);

  // 알림을 읽으면 숫자를 다시 불러옵니다.
  useEffect(() => {
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, reload);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, reload);
  }, [reload]);

  return (
    <NotificationCountContext.Provider
      value={{ unreadCount: enabled ? unreadCount : null, reload }}
    >
      {children}
    </NotificationCountContext.Provider>
  );
}

export function useUnreadNotificationCount() {
  return useContext(NotificationCountContext);
}
