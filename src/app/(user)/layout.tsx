import type { ReactNode } from "react";
import { getMyAccount } from "@/features/auth/api/login-api";
import { getSiteLanguage } from "@/lib/site-language/site-language-cookie";
import NotificationBell from "@/features/notification/components/organisms/NotificationBell";
import { SiteHeader } from "@/shared/components/layout/SiteHeader";
import { SiteFooter } from "@/shared/components/layout/SiteFooter";
import FavoriteToast from "@/shared/components/ui/FavoriteToast";

type UserLayoutProps = Readonly<{
  children: ReactNode;
}>;

/** 사용자 화면 공통 레이아웃: 헤더와 푸터를 붙입니다. 헤더에는 로그인 상태를, 헤더·푸터에는 쿠키에 저장된 언어를 넘깁니다. */
export default async function UserLayout({ children }: UserLayoutProps) {
  const [myAccount, language] = await Promise.all([getMyAccount(), getSiteLanguage()]);

  return (
    <>
      <SiteHeader
        isLoggedIn={myAccount !== null}
        notificationSlot={<NotificationBell />}
        language={language}
      />
      {children}
      <SiteFooter language={language} />
      <FavoriteToast />
    </>
  );
}
