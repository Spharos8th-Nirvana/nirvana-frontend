"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PostLoginLink({
  className,
  returnAnchor,
}: {
  className: string;
  returnAnchor?: string;
}) {
  const pathname = usePathname();

  const returnTo = returnAnchor ? `${pathname}#${returnAnchor}` : pathname;

  return (
    <Link href={{ pathname: "/login", query: { returnTo } }} className={className}>
      로그인
    </Link>
  );
}
