import type { ReactNode } from "react";
import { getMyAccount } from "@/features/auth/api/login-api";
import NotificationMenuBadge from "@/features/notification/components/molecules/NotificationMenuBadge";
import NotificationMenuLink from "@/features/notification/components/molecules/NotificationMenuLink";
import NotificationBell from "@/features/notification/components/organisms/NotificationBell";
import { NotificationCountProvider } from "@/features/notification/hooks/useUnreadNotificationCount";
import { SiteHeader } from "@/shared/components/layout/SiteHeader";
import { SiteFooter } from "@/shared/components/layout/SiteFooter";
import FavoriteToast from "@/shared/components/ui/FavoriteToast";

type UserLayoutProps = Readonly<{
  children: ReactNode;
}>;

/** 사용자 화면 공통 레이아웃: 헤더와 푸터를 붙입니다. 헤더에는 로그인 상태를 넘깁니다. 언어는 헤더·푸터가 next-intl로 직접 읽습니다. */
export default async function UserLayout({ children }: UserLayoutProps) {
  const myAccount = await getMyAccount();
  const isLoggedIn = myAccount !== null;

  return (
    <>
      {/* 안 읽은 알림 수는 한 번만 불러와 헤더 알림 버튼 · 휴대폰 메뉴 숫자 · 메뉴 안 '알림'이 함께 씁니다. */}
      <NotificationCountProvider enabled={isLoggedIn}>
        <SiteHeader
          isLoggedIn={isLoggedIn}
          notificationSlot={<NotificationBell />}
          notificationMenuBadgeSlot={<NotificationMenuBadge />}
          notificationMenuItemSlot={<NotificationMenuLink />}
        />
      </NotificationCountProvider>
      {children}
      <SiteFooter />
      <FavoriteToast />
    </>
  );
}
