import Link from "next/link";
import { SITE_LAYOUT_MESSAGES } from "@/shared/components/layout/site-layout-messages";
import type { SiteLanguage } from "@/shared/utils/site-language";

type SiteFooterProps = {
  /** 화면 틀 언어. 레이아웃(app)이 쿠키에서 읽어 넘깁니다. */
  language: SiteLanguage;
};

export function SiteFooter({ language }: SiteFooterProps) {
  const text = SITE_LAYOUT_MESSAGES[language].footer;
  const footerMenus = [
    {
      title: text.explore,
      links: [
        { label: text.temples, href: "/temples" },
        { label: text.programs, href: "/programs" },
        { label: text.community, href: "/community" },
        { label: text.notices, href: "/community/notices" },
      ],
    },
    {
      title: text.support,
      links: [
        { label: text.faq, href: "/community/faq" },
        { label: text.terms, href: "/terms" },
        { label: text.privacy, href: "/privacy" },
      ],
    },
    {
      title: text.company,
      links: [{ label: text.about, href: "/about" }],
    },
  ];

  return (
    <footer
      lang={language === "en" ? "en" : undefined}
      className="bg-background px-4 pb-6 pt-12 sm:px-6 sm:pb-8 sm:pt-14 md:px-10 md:pt-16"
    >
      <div className="mx-auto max-w-6xl">
        {/* 푸터 상단 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-border pb-8 sm:grid-cols-4 sm:gap-8 sm:pb-10 md:pb-12">
          {/* 로고 및 소개 */}
          <div className="col-span-2 sm:col-span-1">
            <Link href="/" className="font-serif text-2xl font-bold tracking-wide text-primary">
              NIRVANA
            </Link>

            <p className="mt-3 text-xs leading-6 text-muted sm:mt-4">
              {text.tagline[0]}
              <br />
              {text.tagline[1]}
            </p>
          </div>

          {/* 메뉴 */}
          {footerMenus.map((menu) => (
            <div key={menu.title}>
              <h3 className="mb-3 text-xs font-semibold text-primary sm:mb-4 sm:text-sm">
                {menu.title}
              </h3>

              <ul className="space-y-3">
                {menu.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[11px] text-muted transition-colors hover:text-sage-07 sm:text-xs"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 저작권 */}
        <div className="pt-5 sm:pt-6">
          <p className="text-[10px] text-muted/70">© 2026 NIRVANA. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
