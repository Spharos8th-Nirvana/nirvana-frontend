import type { Metadata } from "next";
import Link from "next/link";
import { getMyNotifications } from "@/features/notification/api/notification-api";
import NotificationList from "@/features/notification/components/organisms/NotificationList";
import type { NotificationPage } from "@/features/notification/types/notification";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";
import { buildLoginHref } from "@/shared/utils/login-href";

export const metadata: Metadata = {
  title: "알림",
};

type NotificationsPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

function Notice({ message, showLogin }: { message: string; showLogin?: boolean }) {
  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">알림</h2>
      <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-muted">{message}</p>
        {showLogin && (
          <Link
            href={buildLoginHref("/mypage/notifications")}
            className={`${primaryButtonClassName} mt-6`}
          >
            로그인
          </Link>
        )}
      </div>
    </section>
  );
}

/** 마이페이지 알림: 내 알림 목록 (서버에서 불러옴, 로그인 필요). ?page=2처럼 페이지(1부터) */
export default async function NotificationsPage({ searchParams }: NotificationsPageProps) {
  if (!(await getAccessToken())) {
    return <Notice message="알림은 로그인한 뒤 볼 수 있어요." showLogin />;
  }

  const { page: pageParam } = await searchParams;
  const requested = Math.trunc(Number(Array.isArray(pageParam) ? pageParam[0] : pageParam));
  const page = Number.isFinite(requested) && requested > 1 ? requested : 1;

  let notificationPage: NotificationPage;
  try {
    notificationPage = await getMyNotifications(page - 1);
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
    console.error(
      "[notification] 알림 목록을 불러오지 못했습니다.",
      error instanceof ApiError
        ? { status: error.status, code: error.code }
        : { name: (error as Error)?.name },
    );
    if (error instanceof ApiError && error.status === 401) {
      return <Notice message="로그인이 끝났어요. 다시 로그인해 주세요." showLogin />;
    }
    return <Notice message="알림을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." />;
  }

  return (
    <NotificationList
      notifications={notificationPage.content}
      page={page}
      totalPages={notificationPage.totalPages}
      hasUnread={notificationPage.content.some((notification) => !notification.read)}
    />
  );
}
