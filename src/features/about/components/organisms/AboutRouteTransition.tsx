"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import styles from "./AboutRouteTransition.module.css";

export function AboutRouteTransition() {
  const pathname = usePathname();
  const currentPath = useRef(pathname);
  const finishNavigation = useRef<(() => void) | undefined>(undefined);
  const active = useRef<ViewTransition | undefined>(undefined);

  useLayoutEffect(() => {
    currentPath.current = pathname;
    finishNavigation.current?.();
  }, [pathname]);

  useEffect(() => {
    if (!document.startViewTransition) return;

    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let releaseTimer: number | undefined;

    const start = (destination: string) => {
      const source = currentPath.current;
      if (
        !motion.matches ||
        source === destination ||
        (source !== "/about" && destination !== "/about")
      ) {
        return;
      }

      active.current?.skipTransition();
      finishNavigation.current?.();
      root.dataset.aboutTransition = destination === "/about" ? "enter" : "leave";

      const transition = document.startViewTransition(() => {
        if (currentPath.current !== source) return;

        return new Promise<void>((resolve) => {
          finishNavigation.current = () => {
            window.clearTimeout(releaseTimer);
            finishNavigation.current = undefined;
            resolve();
          };
          releaseTimer = window.setTimeout(() => {
            transition.skipTransition();
            finishNavigation.current?.();
          }, 1200);
        });
      });
      active.current = transition;
      const clear = () => {
        if (active.current !== transition) return;
        active.current = undefined;
        delete root.dataset.aboutTransition;
      };
      void transition.finished.then(clear, clear);
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) {
        return;
      }

      const url = new URL(link.href);
      if (url.origin === location.origin) start(url.pathname);
    };

    const onPopState = () => start(location.pathname);
    const onMotionChange = () => {
      if (motion.matches) return;
      active.current?.skipTransition();
      finishNavigation.current?.();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    motion.addEventListener("change", onMotionChange);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      motion.removeEventListener("change", onMotionChange);
      active.current?.skipTransition();
      finishNavigation.current?.();
      active.current = undefined;
      delete root.dataset.aboutTransition;
    };
  }, []);

  return <span className={styles.marker} hidden />;
}
