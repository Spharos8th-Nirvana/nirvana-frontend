import type { NotificationItem } from "@/features/notification/types/notification";

type NotificationRowProps = {
  notification: NotificationItem;
  onOpen: (notificationUuid: string) => void;
  disabled: boolean;
  busy: boolean;
};

const timeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** 알림 한 줄: 안 읽음 점, 제목, 받은 때, 내용. 누르면 onOpen */
export default function NotificationRow({
  notification,
  onOpen,
  disabled,
  busy,
}: NotificationRowProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(notification.notificationUuid)}
      disabled={disabled}
      aria-busy={busy}
      className="flex w-full cursor-pointer items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none disabled:cursor-wait"
    >
      <span
        aria-hidden="true"
        className={`mt-2 size-2 shrink-0 rounded-full ${notification.read ? "bg-transparent" : "bg-primary"}`}
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span
            className={`text-[15px] ${notification.read ? "font-medium text-muted" : "font-bold text-ink"}`}
          >
            {!notification.read && <span className="sr-only">읽지 않음 </span>}
            {notification.title}
          </span>
          <time dateTime={notification.createdAt} className="shrink-0 text-xs text-muted">
            {timeFormatter.format(new Date(notification.createdAt))}
          </time>
        </span>
        <span className="mt-1 block text-sm leading-6 text-muted">{notification.content}</span>
      </span>
    </button>
  );
}
