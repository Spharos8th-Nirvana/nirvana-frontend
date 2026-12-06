"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { endQuietScrollSoon, startQuietScroll } from "@/shared/utils/quiet-scroll";

const navButtonClassName =
  "rounded-full bg-subtle px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-sage-05 hover:text-primary";

/** 윗글·아랫글을 누를 때 버튼 줄이 화면 어디(위에서 몇 px)에 있었는지 잠깐 기억하는 이름 */
const NAV_TOP_KEY = "nirvana:community-post-nav-top";

/** 목록 옆 ▲윗글 / ▼아랫글 버튼. 갈 글이 없으면 흐리게 */
function PostArrow({
  href,
  direction,
  label,
}: {
  href: string | null;
  direction: "up" | "down";
  label: string;
}) {
  const icon = (
    <svg
      aria-hidden="true"
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "up" ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
    </svg>
  );
  const className =
    "peer flex size-10 items-center justify-center rounded-full bg-subtle transition-colors";
  const tipText = href ? label : `${label} 없음`;

  return (
    <span className="relative inline-flex">
      {href ? (
        <Link
          href={href}
          // 윗글·아랫글로 넘어가도 맨 위로 올라가지 않고, 보던 위치에서 글만 바뀌게
          scroll={false}
          onClick={(event) => {
            const nav = event.currentTarget.closest("[data-post-nav]");
            if (nav) {
              sessionStorage.setItem(NAV_TOP_KEY, String(nav.getBoundingClientRect().top));
            }
            // 글이 바뀌는 동안 헤더가 반응하지 않게 + 새 글이 부드럽게 나타나게 (globals.css post-switch)
            startQuietScroll();
            endQuietScrollSoon(1500); // 안전장치: 새 글에서 다시 짧게 해제됨
            const html = document.documentElement;
            html.setAttribute("data-post-switch", "");
            // 나타나는 움직임이 끝날 즈음 표시 해제 (처음 열 때는 움직이지 않게)
            window.setTimeout(() => html.removeAttribute("data-post-switch"), 900);
          }}
          aria-label={label}
          className={`${className} text-ink hover:bg-sage-05 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
        >
          {icon}
        </Link>
      ) : (
        // 갈 글이 없을 때도 마우스를 올리면 말풍선이 보이도록 포커스 없는 상자로 둠
        <span aria-label={tipText} role="img" className={`${className} text-muted/40`}>
          {icon}
        </span>
      )}

      {/* 말풍선: 마우스를 올리거나 키보드로 오면 위에 "윗글" / "아랫글" */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-[opacity,transform] duration-150 ease-out peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {tipText}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-primary" />
      </span>
    </span>
  );
}

export default function CommunityArticleNav({
  listHref,
  newerHref,
  olderHref,
}: {
  listHref: string;
  newerHref: string | null;
  olderHref: string | null;
}) {
  const navRef = useRef<HTMLElement>(null);

  // 윗글·아랫글로 넘어왔으면, 버튼 줄을 누르기 전과 같은 화면 위치에 다시 놓기
  // (본문 길이가 글마다 달라도 누른 화살표가 손가락·마우스 아래 그대로 있게)
  useLayoutEffect(() => {
    const saved = sessionStorage.getItem(NAV_TOP_KEY);
    if (saved === null || !navRef.current) return;
    sessionStorage.removeItem(NAV_TOP_KEY);
    const offset = navRef.current.getBoundingClientRect().top - Number(saved);
    window.scrollTo({ top: window.scrollY + offset, behavior: "instant" });
    endQuietScrollSoon();
  }, []);

  return (
    <nav aria-label="글 이동" ref={navRef} data-post-nav className="flex items-center gap-2">
      <Link href={listHref} className={navButtonClassName}>
        목록
      </Link>
      <PostArrow href={newerHref} direction="up" label="윗글" />
      <PostArrow href={olderHref} direction="down" label="아랫글" />
    </nav>
  );
}
