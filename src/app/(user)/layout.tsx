import type { ReactNode } from "react";
import { getMyAccount } from "@/features/auth/api/login-api";
import NotificationBell from "@/features/notification/components/organisms/NotificationBell";
import { SiteHeader } from "@/shared/components/layout/SiteHeader";
import { SiteFooter } from "@/shared/components/layout/SiteFooter";
import FavoriteToast from "@/shared/components/ui/FavoriteToast";

type UserLayoutProps = Readonly<{
  children: ReactNode;
}>;

/** 사용자 화면 공통 레이아웃: 헤더와 푸터를 붙입니다. 헤더에는 로그인 상태를 넘깁니다. 언어는 헤더·푸터가 next-intl로 직접 읽습니다. */
export default async function UserLayout({ children }: UserLayoutProps) {
  const myAccount = await getMyAccount();

  return (
    <>
      <SiteHeader isLoggedIn={myAccount !== null} notificationSlot={<NotificationBell />} />
      {children}
      <SiteFooter />
      <FavoriteToast />
    </>
  );
}
