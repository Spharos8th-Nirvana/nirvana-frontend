"use client";

import { Fragment, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { setSiteLanguageAction } from "@/actions/site-language";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { buildLoginHref } from "@/shared/utils/login-href";
import type { SiteLanguage } from "@/shared/utils/site-language";

const navItems = [
  { key: "temples", href: "/temples" },
  { key: "programs", href: "/programs" },
  { key: "community", href: "/community" },
  { key: "about", href: "/about" },
] as const;

const languageOptions = [
  { value: "ko", label: "KR" },
  { value: "en", label: "EN" },
] as const;

type LanguageSwitchProps = {
  language: SiteLanguage;
  /** 모음 이름 (화면 읽기용) */
  groupLabel: string;
  className: string;
  separatorClassName: string;
  /** 고르지 않은 언어 글자 색 */
  inactiveClassName: string;
};

/** KR | EN 버튼. 누르면 서버가 언어 쿠키를 저장하고 화면을 다시 그립니다. */
function LanguageSwitch({
  language,
  groupLabel,
  className,
  separatorClassName,
  inactiveClassName,
}: LanguageSwitchProps) {
  return (
    <form action={setSiteLanguageAction} aria-label={groupLabel} className={className}>
      {languageOptions.map((option, index) => (
        <Fragment key={option.value}>
          {index > 0 && (
            <span aria-hidden="true" className={separatorClassName}>
              |
            </span>
          )}
          <button
            type="submit"
            name="language"
            value={option.value}
            lang={option.value}
            aria-pressed={language === option.value}
            className={`cursor-pointer ${language === option.value ? "font-semibold" : inactiveClassName}`}
          >
            {option.label}
          </button>
        </Fragment>
      ))}
    </form>
  );
}

type SiteHeaderProps = {
  /** 로그인 상태. 서버(layout)가 내 계정 API로 확인해서 넘깁니다. */
  isLoggedIn: boolean;
  /** 로그인했을 때 마이페이지 왼쪽에 넣을 알림 버튼. 레이아웃(app)이 넘깁니다. */
  notificationSlot?: ReactNode;
  /** 휴대폰 메뉴(☰) 버튼 위에 붙일 안 읽은 알림 수. 레이아웃(app)이 넘깁니다. */
  notificationMenuBadgeSlot?: ReactNode;
  /** 휴대폰 메뉴 안에 넣을 '알림' 항목. 레이아웃(app)이 넘깁니다. */
  notificationMenuItemSlot?: ReactNode;
};

export function SiteHeader({
  isLoggedIn,
  notificationSlot,
  notificationMenuBadgeSlot,
  notificationMenuItemSlot,
}: SiteHeaderProps) {
  const language = useLocale();
  const t = useTranslations("SiteLayout");
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const previousScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousY = previousScrollY.current;

      // 페이지 최상단에서는 헤더 표시
      if (currentScrollY <= 20) {
        setIsHeaderVisible(true);
        setIsScrolled(false);
      } else {
        setIsScrolled(true);

        // 아래로 스크롤하면 헤더 숨기기
        if (currentScrollY > previousY) {
          setIsHeaderVisible(false);
        }

        // 위로 스크롤하면 헤더 표시
        if (currentScrollY < previousY) {
          setIsHeaderVisible(true);
        }
      }

      previousScrollY.current = currentScrollY;
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // 모바일 메뉴를 열면 hero 위라도 흰 헤더로 바꿔, 아래로 펼쳐지는 메뉴와 바탕이 이어지게 합니다.
  const isSolid = isScrolled || isMenuOpen;

  // 기본은 흰 배경 헤더입니다. 최상단(스크롤 전)이면서 페이지에 hero가 있을 때만
  // over-hero: 스타일(투명 배경, 흰 글씨)이 적용됩니다. (globals.css의 over-hero 변형)
  const headerTone = isSolid
    ? "border-border bg-white/95 text-primary shadow-sm backdrop-blur-lg"
    : "border-border bg-white/95 text-primary shadow-sm backdrop-blur-lg over-hero:border-white/20 over-hero:bg-transparent over-hero:text-white over-hero:shadow-none over-hero:backdrop-blur-none";
  const textColor = isSolid ? "text-primary" : "text-primary over-hero:text-white";
  const separatorColor = isSolid ? "text-sage-05" : "text-sage-05 over-hero:text-white/50";
  const subTextColor = isSolid ? "text-primary/60" : "text-primary/60 over-hero:text-white/60";
  const loginTone = isSolid
    ? "border-primary hover:bg-primary hover:!text-white"
    : "border-primary hover:bg-primary hover:!text-white over-hero:border-white over-hero:hover:bg-white over-hero:hover:!text-primary";
  // 메뉴가 열리면 헤더가 항상 흰색이라, 메뉴도 헤더와 같은 바탕으로 이어 붙입니다.
  const mobileMenuTone = "border-border bg-white/95 backdrop-blur-lg";

  const navigation = navItems.map((item) => {
    const current = pathname === item.href
      ? "page"
      : pathname?.startsWith(`${item.href}/`)
        ? "location"
        : undefined;

    return { ...item, label: t(`nav.${item.key}`), current } as const;
  });

  /**
   * 로그인 뒤 지금 보던 화면으로 돌아오게, 누르는 순간의 주소(검색·필터 값 포함)를 next로 넘깁니다.
   * 새 탭으로 열기(Ctrl·⌘·Shift 클릭, 가운데 클릭)는 브라우저에 맡깁니다. 그때는 href의 주소(경로만)를 씁니다.
   */
  const handleLoginClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    router.push(buildLoginHref(`${window.location.pathname}${window.location.search}`));
  };

  return (
    <header
      lang={language === "en" ? "en" : undefined}
      data-site-header
      data-scrolled={isScrolled}
      data-visible={isHeaderVisible}
      className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-all duration-1000 ease-in-out ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      } ${headerTone}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10">
        {/* 로고 */}
        <Link href="/" className={`font-serif text-2xl font-bold tracking-wide ${textColor}`}>
          NIRVANA
        </Link>

        {/* 데스크톱 메뉴 */}
        <nav className="hidden translate-y-0.5 items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.current}
              className={`relative text-sm font-bold after:absolute after:-bottom-1 after:h-px after:bg-current after:transition-all after:duration-300 after:ease-out ${item.current ? "after:left-0 after:w-full" : "after:left-1/2 after:w-0 hover:after:left-0 hover:after:w-full focus-visible:after:left-0 focus-visible:after:w-full"} ${textColor}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* 오른쪽 메뉴 */}
        <div className="flex items-center gap-3">
          {/* 언어 선택 */}
          <LanguageSwitch
            language={language}
            groupLabel={t("language")}
            className={`hidden items-center gap-2 text-xs sm:flex ${textColor}`}
            separatorClassName={separatorColor}
            inactiveClassName={subTextColor}
          />

          {/* 로그인 전: 로그인 / 로그인 후: 마이페이지·로그아웃 */}
          {isLoggedIn ? (
            <>
              {/* 알림 버튼 안 문구는 아직 한국어만 있습니다.
                  휴대폰(sm 미만)에서는 숨기고, 메뉴(☰) 위 숫자와 메뉴 안 '알림'으로 보여 줍니다. */}
              {notificationSlot && (
                <div lang="ko" className={`hidden sm:block ${textColor}`}>
                  {notificationSlot}
                </div>
              )}
              <Link
                href="/mypage"
                className={`hidden text-xs font-semibold sm:inline ${textColor}`}
              >
                {t("myPage")}
              </Link>
              {/* 휴대폰(sm 미만)에서는 메뉴(☰) 옆에서 잘못 누르기 쉬워 메뉴 안으로 옮깁니다. */}
              <form action={logoutAction} className="hidden sm:block">
                <button
                  type="submit"
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs transition-[color,border-color,background-color] duration-1000 ease-in-out ${textColor} ${loginTone}`}
                >
                  {t("logout")}
                </button>
              </form>
            </>
          ) : (
            <Link
              href={buildLoginHref(pathname)}
              onClick={handleLoginClick}
              className={`rounded-full border px-4 py-2 text-xs transition-[color,border-color,background-color] duration-1000 ease-in-out ${textColor} ${loginTone}`}
            >
              {t("login")}
            </Link>
          )}

          {/* 모바일 햄버거 버튼 */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className={`relative flex h-9 w-9 items-center justify-center text-2xl md:hidden ${textColor}`}
          >
            {isMenuOpen ? "×" : "☰"}
            {/* 휴대폰에서 메뉴가 닫혀 있을 때 안 읽은 알림 수 */}
            {isLoggedIn && !isMenuOpen && (
              <span className="sm:hidden">{notificationMenuBadgeSlot}</span>
            )}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {isMenuOpen && (
        <nav id="mobile-menu" className={`border-t px-6 py-4 md:hidden ${mobileMenuTone}`}>
          <div className="flex flex-col gap-4">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.current}
                onClick={() => setIsMenuOpen(false)}
                className={`text-sm font-medium transition-all hover:font-bold ${item.current ? "underline underline-offset-4" : ""} ${textColor}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* 휴대폰(sm 미만) '내 메뉴' 줄: 사이트 메뉴와 나눠 알림 · 마이페이지를 아이콘과 함께 묶습니다.
              (넓은 화면에서는 둘 다 헤더 오른쪽에 있음) */}
          {isLoggedIn && (
            <div className="mt-4 flex items-center gap-6 border-t border-border pt-4 sm:hidden">
              {notificationMenuItemSlot && (
                <div lang="ko" onClick={() => setIsMenuOpen(false)}>
                  {notificationMenuItemSlot}
                </div>
              )}
              <Link
                href="/mypage"
                aria-current={pathname.startsWith("/mypage") ? "page" : undefined}
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-2 text-sm font-medium transition-all hover:font-bold ${pathname.startsWith("/mypage") ? "underline underline-offset-4" : ""} ${textColor}`}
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
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
                {t("myPage")}
              </Link>
            </div>
          )}

          {/* 모바일 맨 아래 줄: 왼쪽 언어 선택, 오른쪽 로그아웃 (넓은 화면에서는 둘 다 헤더 오른쪽에 있음) */}
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4 sm:hidden">
            <LanguageSwitch
              language={language}
              groupLabel={t("language")}
              className={`flex items-center gap-2 text-xs ${textColor}`}
              separatorClassName={separatorColor}
              inactiveClassName={subTextColor}
            />
            {isLoggedIn && (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className={`cursor-pointer text-xs transition-all hover:font-bold ${subTextColor}`}
                >
                  {t("logout")}
                </button>
              </form>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
