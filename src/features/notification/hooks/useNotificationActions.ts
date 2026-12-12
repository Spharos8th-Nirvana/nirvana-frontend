"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { openNotificationAction, readAllNotificationsAction } from "@/actions/notification";
import { NOTIFICATIONS_CHANGED_EVENT } from "@/features/notification/types/notification";

/** 헤더 숫자·알림 창을 다시 불러오게 알립니다. */
function notifyChanged() {
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
}

/**
 * 알림 열기(읽음 처리 후 해당 화면으로)와 모두 읽음.
 * onNavigate: 다른 화면으로 가기 직전에 부름 (알림 창 닫기)
 */
export function useNotificationActions(onNavigate?: () => void) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [openingUuid, setOpeningUuid] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const open = (notificationUuid: string) => {
    if (isPending) return;
    setMessage(null);
    setOpeningUuid(notificationUuid);
    startTransition(async () => {
      const result = await openNotificationAction(notificationUuid);
      setOpeningUuid(null);
      notifyChanged();
      if (result.ok) {
        onNavigate?.();
        router.push(result.href);
        return;
      }
      setMessage(result.message);
      router.refresh();
    });
  };

  const readAll = () => {
    if (isPending) return;
    setMessage(null);
    startTransition(async () => {
      const result = await readAllNotificationsAction();
      if (!result.ok) {
        setMessage(result.message ?? "모두 읽음으로 바꾸지 못했어요.");
        return;
      }
      notifyChanged();
      router.refresh();
    });
  };

  return { open, readAll, message, openingUuid, isPending };
}
