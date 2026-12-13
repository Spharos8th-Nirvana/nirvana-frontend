import Link from "next/link";

const footerMenus = [
  {
    title: "탐색",
    links: [
      { label: "사찰", href: "/temples" },
      { label: "프로그램", href: "/programs" },
      { label: "커뮤니티", href: "/community" },
      { label: "공지사항", href: "/community/notices" },
    ],
  },
  {
    title: "지원",
    links: [
      { label: "자주 묻는 질문", href: "/community/faq" },
      { label: "이용약관", href: "/terms" },
      { label: "개인정보처리방침", href: "/privacy" },
    ],
  },
  {
    title: "회사",
    links: [{ label: "너바나 소개", href: "/about" }],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-background px-4 pb-6 pt-12 sm:px-6 sm:pb-8 sm:pt-14 md:px-10 md:pt-16">
      <div className="mx-auto max-w-6xl">
        {/* 푸터 상단 */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-border pb-8 sm:grid-cols-4 sm:gap-8 sm:pb-10 md:pb-12">
          {/* 로고 및 소개 */}
          <div className="col-span-2 sm:col-span-1">
            <Link href="/" className="font-serif text-2xl font-bold tracking-wide text-primary">
              NIRVANA
            </Link>

            <p className="mt-3 text-xs leading-6 text-muted sm:mt-4">
              일상과 산사 사이,
              <br />
              나를 위한 작은 여행.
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
