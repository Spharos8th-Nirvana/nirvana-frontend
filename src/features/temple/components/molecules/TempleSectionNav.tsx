"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { TempleSectionNavItem } from "@/features/temple/types/temple-detail";

/*
 * 화면 아래 가운데 떠 있는 알약 모양 목차.
 * 지금 읽고 있는 구역을 따라 초록 알약이 옮겨 갑니다. 동작 줄이기 설정이면 바로 바뀝니다.
 */
export default function TempleSectionNav({ items }: { items: TempleSectionNavItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    // 화면 가운데 줄에 걸친 구역을 "지금 읽는 곳"으로 봅니다.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="페이지 안 목차"
      data-floating-nav
      className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4"
    >
      <ul className="flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-white/90 p-1 shadow-[0_6px_24px_rgba(25,45,34,0.14)] ring-1 ring-primary/5 backdrop-blur-md [scrollbar-width:none]">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="relative shrink-0">
              {active ? (
                <motion.span
                  layoutId="temple-section-pill"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", duration: 0.35, bounce: 0.12 }
                  }
                />
              ) : null}
              <a
                href={`#${item.id}`}
                aria-current={active ? "true" : undefined}
                onClick={() => setActiveId(item.id)}
                className={`relative flex h-11 touch-manipulation items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:px-5 ${
                  active
                    ? "text-action"
                    : item.emphasis
                      ? "bg-action text-primary"
                      : "text-ink hover:text-primary"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
