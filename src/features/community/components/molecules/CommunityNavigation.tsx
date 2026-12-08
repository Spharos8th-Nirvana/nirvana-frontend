import Link from "next/link";

/** 목록으로 갈 때 붙이는 주소 끝. 큰 사진을 건너뛰고 이 메뉴 줄로 바로 내려옵니다. */
export const COMMUNITY_MENU_HASH = "#community-menu";

type CommunityNavigationProps = {
  activePage: "community" | "notices" | "faq";
};

const navigationItems = [
  { href: `/community${COMMUNITY_MENU_HASH}`, label: "커뮤니티", page: "community" },
  { href: `/community/notices${COMMUNITY_MENU_HASH}`, label: "공지사항", page: "notices" },
  { href: `/community/faq${COMMUNITY_MENU_HASH}`, label: "자주 묻는 질문", page: "faq" },
] as const;

export default function CommunityNavigation({ activePage }: CommunityNavigationProps) {
  return (
    <nav
      id="community-menu"
      aria-label="커뮤니티 메뉴"
      className="scroll-mt-16 border-b border-border bg-surface"
    >
      <div className="mx-auto flex max-w-[1200px] px-6 md:px-10">
        {navigationItems.map((item) => {
          const isActive = item.page === activePage;

          return (
            <Link
              key={item.page}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "border-b-2 border-primary px-5 py-4 text-sm font-bold text-primary"
                  : "px-5 py-4 text-sm text-muted transition-colors hover:text-primary"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
