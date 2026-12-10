"use client";

import { IconButton, IconButtonParticles } from "@animate-ui/react/primitives/buttons/icon";
import type { ComponentProps, MouseEvent } from "react";
import { toggleFavorite, useIsFavorite } from "@/shared/hooks/useFavorites";
import type { FavoriteCard } from "@/features/favorite/types/favorite";

type FavoriteButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  "type" | "onClick" | "children" | "aria-label" | "aria-pressed" | "asChild"
> & {
  target: Omit<FavoriteCard, "createdAt">;
};

export default function FavoriteButton({ target, className = "", ...buttonProps }: FavoriteButtonProps) {
  const isFavorite = useIsFavorite(target.targetType, target.targetUuid);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(target);
  };

  return (
    <IconButton
      {...buttonProps}
      type="button"
      onClick={handleClick}
      style={{ ...buttonProps.style, position: "absolute" }}
      aria-pressed={isFavorite}
      aria-label={`${target.name} ${isFavorite ? "찜 해제" : "찜하기"}`}
      className={`pointer-events-auto absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full bg-[rgba(15,26,21,0.25)] shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none motion-reduce:transition-none ${className} ${isFavorite ? "text-[#D76855]" : "text-white"}`}
    >
      <span className="inline-flex">
        <svg viewBox="0 0 24 24" className="size-5 transition-[fill,color] duration-200 ease-out" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
        </svg>
      </span>
      <IconButtonParticles className="text-neutral-500" />
    </IconButton>
  );
}
