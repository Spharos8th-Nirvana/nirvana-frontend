"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { subscribeFavoriteNotice, type FavoriteNotice } from "@/shared/utils/favorite-notice";

const SHOW_MS = 3500;

export default function FavoriteToast() {
  const [notice, setNotice] = useState<FavoriteNotice | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopTimer = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const startTimer = () => {
    stopTimer();
    timer.current = setTimeout(() => setVisible(false), SHOW_MS);
  };

  useEffect(() => {
    const unsubscribe = subscribeFavoriteNotice((next) => {
      setNotice(next);
      setVisible(true);
      stopTimer();
      timer.current = setTimeout(() => setVisible(false), SHOW_MS);
    });
    return () => {
      unsubscribe();
      stopTimer();
    };
  }, []);

  const added = notice?.kind === "added";
  const message = !notice
    ? ""
    : notice.kind === "error"
      ? notice.message
      : added
        ? "찜 목록에 담았어요"
        : "찜을 해제했어요";
  // 담았으면 즐겨찾기로, 로그인이 필요하면 로그인으로 가는 링크
  const link = added
    ? { href: "/mypage/favorites", label: "보러 가기" }
    : notice?.kind === "error" && notice.loginHref
      ? { href: notice.loginHref, label: "로그인하기" }
      : null;

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+var(--floating-nav-offset,0px))] z-50 flex justify-center px-4">
      {notice && (
        <div
          key={notice.at}
          onMouseEnter={stopTimer}
          onMouseLeave={startTimer}
          onFocus={stopTimer}
          onBlur={startTimer}
          className={`flex min-h-[54px] w-fit max-w-full items-center gap-3 rounded-full bg-primary px-4 py-3 text-sm text-white shadow-[0_12px_30px_rgba(23,45,34,0.25)] animate-[favorite-toast-in_220ms_cubic-bezier(0.16,1,0.3,1)_backwards] transition-opacity duration-200 ease-out motion-reduce:animate-none motion-reduce:transition-none ${visible ? "pointer-events-auto opacity-100" : "opacity-0"}`}
        >
          <svg aria-hidden="true" width={18} height={18} viewBox="0 0 24 24" fill={added ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${added ? "text-[#E9907F]" : "text-white/70"}`}>
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
          </svg>
          <span className="truncate">{message}</span>
          {link ? (
            <Link href={link.href} tabIndex={visible ? undefined : -1} onClick={() => setVisible(false)} className="whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-center text-xs font-semibold transition-colors hover:bg-white/25">
              {link.label}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
