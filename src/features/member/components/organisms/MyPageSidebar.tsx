"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/**
 * 마이페이지 메뉴 (와이어프레임 순서).
 * ready: false인 메뉴는 화면이 아직 없어서 누를 수 없고 "준비 중"으로 보입니다.
 * 화면을 만들면 ready를 true로 바꿉니다.
 */
const myPageMenus: { label: string; href: string; ready: boolean; icon: ReactNode }[] = [
  {
    label: "예약 내역",
    href: "/mypage",
    ready: true,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4" />
      </>
    ),
  },
  {
    label: "알림",
    href: "/mypage/notifications",
    ready: true,
    icon: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />,
  },
  {
    label: "패스포트",
    href: "/mypage/passport",
    ready: true,
    icon: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <circle cx="12" cy="10" r="3" />
        <path d="M9 17h6" />
      </>
    ),
  },
  {
    label: "즐겨찾기",
    href: "/mypage/favorites",
    ready: true,
    icon: (
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    ),
  },
  {
    label: "후기 관리",
    href: "/mypage/reviews",
    ready: true,
    icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5" />,
  },
  {
    label: "게시글",
    href: "/mypage/posts",
    ready: true,
    icon: <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />,
  },
  {
    label: "회원정보 수정",
    href: "/mypage/profile",
    ready: true,
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
  },
];

/** 메뉴 글자 앞 선 아이콘 (18px). 화면 읽기 프로그램은 메뉴 이름만 읽습니다. */
function MenuIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

/** 지금 주소가 이 메뉴이거나 그 하위 주소인지. 예약 내역(/mypage)은 정확히 같을 때만 강조합니다. */
function isMenuActive(pathname: string, href: string): boolean {
  if (href === "/mypage") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MyPageSidebar() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  // 휴대폰 가로 목록: 지금 메뉴가 화면 밖에 있으면 가운데로 밀어 보여 줍니다. (페이지 세로 스크롤은 건드리지 않음)
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  // 마우스로도 가로 목록을 끌어 옮길 수 있게 합니다. (손가락 터치는 브라우저가 원래 밀어 줌)
  // 조금이라도 끌었으면 손을 뗄 때 메뉴가 눌리지 않게 막습니다.
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });

  const handlePointerDown = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    if (event.pointerType !== "mouse" || event.button !== 0 || !list) return;
    if (list.scrollWidth <= list.clientWidth) return;
    drag.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScroll: list.scrollLeft,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    const state = drag.current;
    if (!state.active || !list) return;
    const distance = event.clientX - state.startX;
    if (!state.moved && Math.abs(distance) < 5) return;
    if (!state.moved) {
      state.moved = true;
      list.setPointerCapture(event.pointerId);
    }
    list.scrollLeft = state.startScroll - distance;
  };

  const endDrag = (event: PointerEvent<HTMLUListElement>) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    if (listRef.current?.hasPointerCapture(event.pointerId)) {
      listRef.current.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <nav
      aria-label="마이페이지 메뉴"
      className="md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-surface"
    >
      {/* 휴대폰: 위쪽 가로 목록(옆으로 밀기, 오른쪽 끝을 흐리게 해 더 있다는 걸 알림) / 넓은 화면: 왼쪽 세로 목록 */}
      <ul
        ref={listRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (!drag.current.moved) return;
          drag.current.moved = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
        className="relative -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] [scrollbar-width:none] md:mx-0 md:[mask-image:none] md:flex-col md:gap-0 md:divide-y md:divide-border md:overflow-visible md:px-0 md:pb-0"
      >
        {myPageMenus.map((menu) => {
          const isActive = isMenuActive(pathname, menu.href);

          // 메뉴 화면은 아직 없지만 그 하위 화면(예: 후기 작성)에 있을 때: 강조만 하고 누를 수는 없습니다.
          if (!menu.ready && isActive) {
            return (
              <li key={menu.href} className="shrink-0">
                <span
                  aria-current="page"
                  className="flex items-center gap-3.5 md:gap-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white md:rounded-none md:py-3"
                >
                  <MenuIcon>{menu.icon}</MenuIcon>
                  {menu.label}
                </span>
              </li>
            );
          }

          if (!menu.ready) {
            return (
              <li key={menu.href} className="shrink-0">
                <span className="flex items-center gap-3.5 md:gap-4 rounded-full px-4 py-2 text-sm text-muted/70 md:rounded-xl md:px-4 md:py-3">
                  <MenuIcon>{menu.icon}</MenuIcon>
                  {menu.label}
                  <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] text-muted">
                    준비 중
                  </span>
                </span>
              </li>
            );
          }

          return (
            <li key={menu.href} className="shrink-0">
              <Link
                href={menu.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3.5 md:gap-4 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition md:rounded-none md:py-3 ${
                  isActive ? "bg-primary text-white" : "text-ink hover:bg-subtle"
                }`}
              >
                {/* 지금 메뉴가 아니면 아이콘은 조금 연하게, 지금 메뉴는 글자와 같은 흰색 */}
                <span className={isActive ? "" : "text-primary"}>
                  <MenuIcon>{menu.icon}</MenuIcon>
                </span>
                {menu.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
