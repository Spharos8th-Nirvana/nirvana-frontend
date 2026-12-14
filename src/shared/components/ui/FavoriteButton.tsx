"use client";

import { IconButton, IconButtonParticles } from "@animate-ui/react/primitives/buttons/icon";
import { useTranslations } from "next-intl";
import { useState, type ComponentProps, type MouseEvent } from "react";
import { setFavoriteAction } from "@/actions/favorite";
import type { FavoriteTarget } from "@/features/favorite/types/favorite";
import { publishFavoriteNotice } from "@/shared/utils/favorite-notice";

type FavoriteButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  "type" | "onClick" | "children" | "aria-label" | "aria-pressed" | "asChild" | "disabled"
> & {
  target: FavoriteTarget;
  /** 서버에서 불러온 처음 상태 (로그인하지 않았으면 false) */
  initialFavorited: boolean;
  /** 저장에 성공했을 때 바뀐 상태를 알려 줍니다. (화면에서 필터로 카드를 숨겼다 다시 보일 때 상태 유지용) */
  onFavoritedChange?: (favorited: boolean) => void;
  /**
   * icon(기본): 사진 오른쪽 위에 떠 있는 둥근 하트
   * labeled: 하트 + "찜하기/찜했어요" 글자 버튼 (사찰 상세처럼 밝은 바탕 위, 제자리에 놓임).
   *   모바일(640px 미만)에서는 글자를 숨기고 같은 높이의 둥근 하트만 보여 줍니다.
   */
  variant?: "icon" | "labeled";
};

const ICON_CLASS =
  "pointer-events-auto absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full bg-[rgba(15,26,21,0.25)] shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110 active:scale-95";
const LABELED_CLASS =
  "relative inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-primary/25 bg-white/70 sm:w-auto sm:px-4 text-sm font-medium text-primary transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-primary active:scale-[0.97]";

/** 지금 보고 있는 주소 (로그인 뒤 돌아올 곳) */
function getLoginHref() {
  const next = `${window.location.pathname}${window.location.search}`;
  return `/login?next=${encodeURIComponent(next)}`;
}

/**
 * 사찰·프로그램 카드의 하트(찜) 버튼.
 * 누르면 서버에 저장하고, 결과를 화면 아래 알림으로 보여 줍니다. 요청 중에는 다시 누를 수 없습니다.
 */
export default function FavoriteButton({
  target,
  initialFavorited,
  onFavoritedChange,
  variant = "icon",
  className = "",
  ...buttonProps
}: FavoriteButtonProps) {
  const t = useTranslations("Common.favorite");
  const [isFavorite, setIsFavorite] = useState(initialFavorited);
  const [isPending, setIsPending] = useState(false);
  const labeled = variant === "labeled";

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isPending) return;

    setIsPending(true);
    const next = !isFavorite;
    const result = await setFavoriteAction(target.targetType, target.targetUuid, next);
    setIsPending(false);

    if (!result.ok) {
      publishFavoriteNotice({
        kind: "error",
        message: result.message,
        loginHref: result.needsLogin ? getLoginHref() : null,
      });
      return;
    }
    setIsFavorite(result.favorited);
    onFavoritedChange?.(result.favorited);
    publishFavoriteNotice({ kind: result.favorited ? "added" : "removed" });
  };

  return (
    <IconButton
      {...buttonProps}
      type="button"
      onClick={handleClick}
      style={{ ...buttonProps.style, position: labeled ? "relative" : "absolute" }}
      aria-pressed={isFavorite}
      aria-busy={isPending}
      // 글자 버튼은 눌림 상태(aria-pressed)로 찜 여부를 알리고 이름은 그대로 둡니다.
      aria-label={t(labeled || !isFavorite ? "add" : "remove", { name: target.name })}
      className={`${labeled ? LABELED_CLASS : ICON_CLASS} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none aria-busy:cursor-wait ${className} ${labeled ? "" : isFavorite ? "text-[#D76855]" : "text-white"}`}
    >
      <span className={`inline-flex ${labeled && isFavorite ? "text-[#D76855]" : ""}`}>
        <svg
          viewBox="0 0 24 24"
          className="size-5 transition-[fill,color] duration-200 ease-out"
          fill={isFavorite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
        </svg>
      </span>
      {labeled ? (
        <span className="max-sm:hidden">{isFavorite ? t("saved") : t("save")}</span>
      ) : null}
      <IconButtonParticles className="text-neutral-500" />
    </IconButton>
  );
}
