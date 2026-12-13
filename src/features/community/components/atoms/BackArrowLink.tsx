"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { buttonClassName } from "@/shared/components/ui/Button";

type BackArrowLinkProps = {
  /** 돌아갈 이전 페이지가 없을 때(공유 링크로 바로 들어온 경우 등) 갈 주소 */
  fallbackHref: string;
};

/**
 * 글 상세 왼쪽 위 뒤로 가기 화살표.
 * 사이트 안에서 이동해 왔으면 이전 페이지로, 아니면 fallbackHref로 갑니다.
 * Navigation API가 없는 브라우저는 fallbackHref로 갑니다.
 */
export default function BackArrowLink({ fallbackHref }: BackArrowLinkProps) {
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭 열기 등은 링크 기본 동작 그대로
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    // canGoBack은 같은 사이트 안의 이전 기록이 있을 때만 true
    if (typeof navigation !== "undefined" && navigation.canGoBack) {
      event.preventDefault();
      router.back();
    }
  };

  return (
    <Link
      href={fallbackHref}
      onClick={handleClick}
      aria-label="뒤로 가기"
      className={buttonClassName({ variant: "ghost", size: "icon" })}
    >
      <svg
        aria-hidden="true"
        width={20}
        height={20}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </svg>
    </Link>
  );
}
