"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { passportTitleFont } from "@/features/passport/assets/passport-title-font";
import PassportPaperTexture from "@/features/passport/components/molecules/PassportPaperTexture";
import PassportStampItem from "@/features/passport/components/molecules/PassportStampItem";
import type { PassportPeek } from "@/features/passport/types/passport";
import { buttonClassName } from "@/shared/components/ui/Button";

const PASSPORT_PATH = "/mypage/passport";

type HomePassportPeekProps = {
  peek: PassportPeek;
};

/** 버튼 모양: 작은 여권 수첩 (딥 그린 표지 + 사찰 지붕 문양 + 받은 스탬프 수) */
function PassportBooklet({ stampCount }: { stampCount: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-[68px] w-[50px] flex-col items-center justify-center gap-1.5 rounded-l-[3px] rounded-r-lg bg-primary text-passport-paper shadow-[inset_4px_0_0_rgba(0,0,0,0.18),inset_5px_0_0_rgba(255,255,255,0.06),0_8px_20px_rgba(25,45,34,0.28)]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-6"
        stroke="currentColor"
        strokeWidth={1.4}
      >
        <circle cx="12" cy="12" r="10.5" strokeOpacity={0.55} />
        <path
          d="M5 11.5c2.6-.4 5-1.9 7-4 2 2.1 4.4 3.6 7 4M7.5 11v5.5M16.5 11v5.5M6 16.5h12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[7px] leading-none font-semibold tracking-[0.18em]">PASSPORT</span>
      {stampCount > 0 && (
        <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-passport-stamp font-passport-number text-xs font-semibold text-white ring-2 ring-passport-paper">
          {stampCount}
        </span>
      )}
    </span>
  );
}

/**
 * 홈 패스포트 간단 보기 (로그인한 회원만).
 * 첫 화면(hero)을 다 지나 내려가면 오른쪽 아래에 작은 여권 수첩 버튼이 나타나고, 다시 hero로 올라가면 숨습니다.
 * 버튼을 누르면 오른쪽에서 패스포트 요약 패널이 밀려 나옵니다.
 * 닫기·패널 밖·Esc로 닫히고, 닫히면 다시 버튼으로 포커스가 돌아옵니다.
 */
export default function HomePassportPeek({ peek }: HomePassportPeekProps) {
  const t = useTranslations("Home.passport");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isPastHero, setIsPastHero] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("[data-page-hero]");
    // 홈에만 두는 버튼이라 hero가 항상 있습니다. 없으면 버튼을 숨긴 채로 둡니다.
    if (!hero) return;

    // hero가 화면에서 완전히 사라지면 버튼을 보여 줍니다.
    const observer = new IntersectionObserver(([entry]) => {
      setIsPastHero(!entry.isIntersecting);
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
    };
  }, []);

  const finishClose = useCallback(() => {
    setIsOpen(false);
    setIsClosing(false);
    triggerRef.current?.focus();
  }, []);

  const requestClose = useCallback(() => {
    // 움직임 줄이기 설정을 켠 사용자는 애니메이션이 없으므로 바로 닫습니다.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishClose();
      return;
    }

    setIsClosing(true);
  }, [finishClose]);

  useEffect(() => {
    if (!isOpen) return;

    // 패널이 열리면 닫기 버튼으로 포커스를 옮겨 키보드 사용자가 바로 닫을 수 있게 합니다.
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, requestClose]);

  return (
    <>
      {/* 나타나고 숨는 움직임은 바깥 칸이, hover 움직임은 버튼이 맡아 서로 겹치지 않게 합니다. */}
      <div
        inert={!isPastHero || isOpen}
        className={`fixed right-5 bottom-5 z-40 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:translate-y-0 sm:right-8 sm:bottom-8 ${
          isPastHero && !isOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label={t("open", { count: peek.stampCount })}
          onClick={() => setIsOpen(true)}
          className="block -rotate-6 cursor-pointer rounded-lg transition-[rotate,translate,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary active:scale-95 motion-reduce:rotate-0 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:rotate-0"
        >
          <PassportBooklet stampCount={peek.stampCount} />
        </button>
      </div>

      {isOpen && (
        <div className={`fixed inset-0 z-[60] ${passportTitleFont.variable}`}>
          {/* 카드 밖을 누르면 닫힙니다. 화면은 어둡게 하지 않고 카드만 띄웁니다. */}
          <button
            type="button"
            aria-label={t("close")}
            tabIndex={-1}
            onClick={requestClose}
            className="absolute inset-0 cursor-default"
          />

          {/* 여권 카드: 수첩 버튼 자리(오른쪽 아래 모서리)에서 작고 기울어진 채로 시작해 펼쳐집니다. 닫을 때는 다시 수첩 자리로 접혀 들어갑니다. */}
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-passport-title"
            onTransitionEnd={(event) => {
              if (
                isClosing &&
                event.target === event.currentTarget &&
                event.propertyName === "opacity"
              ) {
                finishClose();
              }
            }}
            className={`absolute right-4 bottom-4 left-4 origin-bottom-right transition-[scale,rotate,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] starting:scale-[0.2] starting:-rotate-6 starting:opacity-0 motion-reduce:transition-[opacity] sm:right-8 sm:bottom-8 sm:left-auto sm:w-[340px] ${
              isClosing
                ? "scale-[0.2] -rotate-6 opacity-0 motion-reduce:scale-100 motion-reduce:rotate-0"
                : "scale-100 rotate-0 opacity-100"
            }`}
          >
            {/* 뒤에 겹친 종이 한 장: 카드가 앞으로 열려 나온 것처럼 보이게 합니다. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2 translate-y-2 rotate-[1.5deg] rounded-2xl bg-passport-sheet-1 shadow-passport-float"
            />
            <div className="relative flex max-h-[calc(100svh-2rem)] flex-col overflow-y-auto rounded-2xl bg-passport-paper px-7 pt-9 pb-7 text-ink shadow-passport-paper ring-1 ring-passport-edge">
              <button
                ref={closeButtonRef}
                type="button"
                aria-label={t("close")}
                onClick={requestClose}
                className={buttonClassName({
                  variant: "ghost",
                  size: "iconSm",
                  className: "absolute top-4 right-4 z-10 text-muted hover:bg-passport-hover",
                })}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  className="size-4"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              <PassportCard peek={peek} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}

/** 여권 카드 내용: 제목 → 수치 2칸 → 최근 스탬프 3개 → 전체 보기 (마이페이지 패스포트와 같은 종이·글꼴·도장 칸) */
function PassportCard({ peek }: { peek: PassportPeek }) {
  const t = useTranslations("Home.passport");

  return (
    <>
      <PassportPaperTexture grain />

      <header className="relative">
        <p className="text-[11px] tracking-[0.32em] text-muted">TEMPLE PASSPORT</p>
        <h2
          id="home-passport-title"
          className="mt-2 font-(family-name:--font-passport-title) text-[30px] leading-none font-normal tracking-[0.06em] text-ink"
        >
          {t("title")}
        </h2>
        <p className="mt-3 border-b border-passport-rule pb-3 text-[13px] text-ink-control">
          {t("subtitle")}
        </p>
      </header>

      <dl className="relative mt-4 grid grid-cols-2 divide-x divide-passport-rule">
        <div className="px-2 text-center">
          <dt className="text-[12px] text-muted">{t("stamps")}</dt>
          <dd className="mt-1 flex items-baseline justify-center gap-1">
            <strong className="font-passport-number text-[28px] leading-none font-semibold text-passport-stamp">
              {peek.stampCount}
            </strong>
            <span className="text-sm text-muted">{t("ofPlaces", { total: peek.templeCount })}</span>
          </dd>
        </div>
        <div className="px-2 text-center">
          <dt className="text-[12px] text-muted">{t("regions")}</dt>
          <dd className="mt-1 flex items-baseline justify-center gap-1">
            <strong className="font-passport-number text-[28px] leading-none font-semibold text-passport-stamp">
              {peek.visitedRegionCount}
            </strong>
            <span className="text-sm text-muted">{t("ofPlaces", { total: peek.regionCount })}</span>
          </dd>
        </div>
      </dl>

      {peek.recentStamps.length > 0 ? (
        <ul
          aria-label={t("recent")}
          className="relative mt-6 grid grid-cols-3 gap-x-2 border-t border-passport-rule pt-6"
        >
          {peek.recentStamps.map((item) => (
            <li key={item.templeUuid} className="flex flex-col items-center gap-1.5 text-center">
              <PassportStampItem item={item} imageSize={72} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="relative mt-6 border-t border-passport-rule pt-6 text-center text-[13px] leading-6 text-muted">
          {t("emptyLine1")}
          <br />
          {t("emptyLine2")}
        </p>
      )}

      <Link
        href={PASSPORT_PATH}
        className={buttonClassName({
          variant: "secondary",
          size: "lg",
          className: "relative mt-7 w-full",
        })}
      >
        {t("viewAll")}
      </Link>
    </>
  );
}
