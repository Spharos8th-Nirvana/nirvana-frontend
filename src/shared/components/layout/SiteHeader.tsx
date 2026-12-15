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
  // 메뉴를 열고 닫는 동안에는 헤더 색 바뀜을 메뉴 속도에 맞춥니다. (평소 스크롤 때는 천천히 1초)
  // 메뉴가 다 닫히면(transitionend) 다시 평소 속도로 돌아갑니다.
  const [isMenuToggling, setIsMenuToggling] = useState(false);
  const toneDuration = isMenuToggling ? "duration-300" : "duration-1000";
  // 열려 있거나 닫히는 중이면 true. 메뉴가 다 들어갈 때까지 헤더를 흰색으로 붙잡아 둡니다.
  const isMenuActive = isMenuOpen || isMenuToggling;
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => {
    setIsMenuToggling(true);
    setIsMenuOpen(false);
  };

  // 화면이 넓어져(태블릿·데스크톱) 모바일 메뉴가 사라지면 메뉴 상태도 닫힘으로 되돌립니다.
  // 그대로 두면 보이지 않는 메뉴가 열린 것으로 남아 hero 위 헤더가 계속 흰색이 됩니다.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const handleChange = () => {
      if (!desktop.matches) return;
      setIsMenuOpen(false);
      setIsMenuToggling(false);
    };

    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  // 메뉴가 열려 있을 때 헤더 밖을 누르거나(마우스·손가락) Esc를 누르면 닫습니다.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current?.contains(event.target as Node)) return;
      setIsMenuToggling(true);
      setIsMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuToggling(true);
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);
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
  const isSolid = isScrolled || isMenuActive;

  // 기본은 흰 배경 헤더입니다. 최상단(스크롤 전)이면서 페이지에 hero가 있을 때만
  // over-hero: 스타일(투명 배경, 흰 글씨)이 적용됩니다. (globals.css의 over-hero 변형)
  // 메뉴가 열려 있으면 아래 메뉴와 한 판처럼 보이도록 헤더도 불투명한 흰색으로 둡니다.
  // 휴대폰에서는 hero 위 로고 밑의 흰 줄을 없앱니다. (태블릿·데스크톱은 그대로)
  const headerTone = isMenuActive
    ? "border-border bg-white text-primary"
    : isSolid
      ? "border-border bg-white/95 text-primary shadow-sm backdrop-blur-lg"
      : "border-border bg-white/95 text-primary shadow-sm backdrop-blur-lg over-hero:border-transparent md:over-hero:border-white/20 over-hero:bg-transparent over-hero:text-white over-hero:shadow-none over-hero:backdrop-blur-none";
  const textColor = isSolid ? "text-primary" : "text-primary over-hero:text-white";
  const separatorColor = isSolid ? "text-sage-05" : "text-sage-05 over-hero:text-white/50";
  const subTextColor = isSolid ? "text-primary/60" : "text-primary/60 over-hero:text-white/60";
  const loginTone = isSolid
    ? "border-primary hover:bg-primary hover:!text-white"
    : "border-primary hover:bg-primary hover:!text-white over-hero:border-white over-hero:hover:bg-white over-hero:hover:!text-primary";
  // 메뉴가 열리면 헤더가 항상 흰색이라, 메뉴도 흰 바탕으로 이어 붙입니다.
  // 메뉴는 헤더 아래에 겹쳐 뜨는데, 헤더의 흐림 효과 때문에 메뉴 자체 흐림이 먹지 않아 뒤 글자가 비치지 않도록 불투명하게 둡니다.
  const mobileMenuTone = "border-b border-border bg-white";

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
      ref={headerRef}
      lang={language === "en" ? "en" : undefined}
      data-site-header
      data-scrolled={isScrolled}
      data-visible={isHeaderVisible}
      className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-all ${toneDuration} ease-in-out ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      } ${headerTone}`}
    >
      {/* 메뉴가 이 줄 뒤에서 미끄러져 나오도록, 메뉴를 쓰는 동안 줄을 위에 두고 흰 바탕을 깝니다. */}
      <div
        className={`relative z-10 mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10 ${
          isMenuActive ? "bg-white" : ""
        }`}
      >
        {/* 로고 */}
        <Link href="/" className={`font-serif text-2xl font-bold tracking-wide transition-colors ${toneDuration} ease-in-out ${textColor}`}>
          NIRVANA
        </Link>

        {/* 데스크톱 메뉴: 로고·오른쪽 메뉴와 같은 높이에 맞추고, 태블릿에서는 간격을 줄여 글자가 두 줄로 꺾이지 않게 합니다. */}
        <nav className="hidden items-center gap-5 md:flex lg:gap-8">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.current}
              className={`relative whitespace-nowrap text-sm font-bold after:absolute after:-bottom-1 after:h-px after:bg-current after:transition-all after:duration-300 after:ease-out ${item.current ? "after:left-0 after:w-full" : "after:left-1/2 after:w-0 hover:after:left-0 hover:after:w-full focus-visible:after:left-0 focus-visible:after:w-full"} ${textColor}`}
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
                className={`hidden whitespace-nowrap text-xs font-semibold sm:inline ${textColor}`}
              >
                {t("myPage")}
              </Link>
              {/* 휴대폰(sm 미만)에서는 메뉴(☰) 옆에서 잘못 누르기 쉬워 메뉴 안으로 옮깁니다. */}
              <form action={logoutAction} className="hidden sm:flex">
                <button
                  type="submit"
                  className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-[color,border-color,background-color] ${toneDuration} ease-in-out ${textColor} ${loginTone}`}
                >
                  {t("logout")}
                </button>
              </form>
            </>
          ) : (
            <Link
              href={buildLoginHref(pathname)}
              onClick={handleLoginClick}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-[color,border-color,background-color] ${toneDuration} ease-in-out ${textColor} ${loginTone}`}
            >
              {t("login")}
            </Link>
          )}

          {/* 모바일 햄버거 버튼 */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => {
              setIsMenuToggling(true);
              setIsMenuOpen(!isMenuOpen);
            }}
            aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className={`relative flex h-9 w-9 items-center justify-center transition-colors ${toneDuration} ease-in-out md:hidden ${textColor}`}
          >
            {/* 글자(☰·×)는 기기 글꼴마다 세로 위치가 달라 직접 그린 아이콘을 씁니다.
                열면 세 줄 중 위·아래 줄이 돌아 ×가 되고 가운데 줄은 사라집니다. */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
              className="[&>line]:origin-center [&>line]:transition-[translate,rotate,opacity] [&>line]:duration-200 [&>line]:ease-[cubic-bezier(0.77,0,0.175,1)] [&>line]:[transform-box:fill-box] motion-reduce:[&>line]:transition-none"
            >
              <line
                x1="4"
                y1="7"
                x2="20"
                y2="7"
                className={isMenuOpen ? "translate-y-[5px] rotate-45" : ""}
              />
              <line x1="4" y1="12" x2="20" y2="12" className={isMenuOpen ? "opacity-0" : ""} />
              <line
                x1="4"
                y1="17"
                x2="20"
                y2="17"
                className={isMenuOpen ? "-translate-y-[5px] -rotate-45" : ""}
              />
            </svg>
            {/* 휴대폰에서 메뉴가 닫혀 있을 때 안 읽은 알림 수 */}
            {isLoggedIn && !isMenuOpen && (
              <span className="sm:hidden">{notificationMenuBadgeSlot}</span>
            )}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴: 늘 그려 두고, 헤더 줄 뒤에서 아래로 미끄러져 나왔다가 다시 들어갑니다.
          (열기 320ms: 빠르게 나와 부드럽게 멈춤 / 닫기 280ms: 부드럽게 출발해 들어감.
          움직이는 동안 투명도는 그대로 두고, 움직임 줄이기 설정이면 움직이지 않고 흐려지기만 함)
          닫혀 있을 때는 보이지 않고 눌리지도, 초점이 가지도 않습니다. */}
      <nav
        id="mobile-menu"
        aria-hidden={!isMenuOpen}
        onTransitionEnd={(event) => {
          if (
            !isMenuOpen &&
            event.target === event.currentTarget &&
            event.propertyName === "visibility"
          ) {
            setIsMenuToggling(false);
          }
        }}
        className={`absolute inset-x-0 top-full px-6 py-4 shadow-sm transition-[translate,opacity,visibility] md:hidden motion-reduce:translate-y-0 ${mobileMenuTone} ${
          isMenuOpen
            ? "visible translate-y-0 opacity-100 duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
            : "pointer-events-none invisible -translate-y-full duration-[280ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:opacity-0"
        }`}
      >
        {/* 메뉴 줄: 누르는 동안(휴대폰)·마우스를 올렸을 때 줄 전체에 옅은 바탕을 깔아 눌린 곳을 분명히 보여 줍니다.
            글자를 굵게 바꾸던 방식은 휴대폰에서 보이지 않고 글자 폭이 흔들려 바꿨습니다. */}
        <div className="-mx-3 flex flex-col gap-1">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.current}
              onClick={closeMenu}
              className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-subtle active:bg-subtle ${item.current ? "underline underline-offset-4" : ""} ${textColor}`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* 휴대폰(sm 미만) '내 메뉴' 줄: 사이트 메뉴와 나눠 알림 · 마이페이지를 아이콘과 함께 묶습니다.
            (넓은 화면에서는 둘 다 헤더 오른쪽에 있음) */}
        {isLoggedIn && (
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 sm:hidden [&>*:first-child]:-ml-3">
            {notificationMenuItemSlot && (
              <div lang="ko" onClick={closeMenu}>
                {notificationMenuItemSlot}
              </div>
            )}
            <Link
              href="/mypage"
              aria-current={pathname.startsWith("/mypage") ? "page" : undefined}
              onClick={closeMenu}
              className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-subtle active:bg-subtle ${pathname.startsWith("/mypage") ? "underline underline-offset-4" : ""} ${textColor}`}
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
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3 sm:hidden">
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
                className={`-mr-3 cursor-pointer rounded-lg px-3 py-2 text-xs transition-colors duration-150 hover:bg-subtle active:bg-subtle ${subTextColor}`}
              >
                {t("logout")}
              </button>
            </form>
          )}
        </div>
      </nav>
    </header>
  );
}
