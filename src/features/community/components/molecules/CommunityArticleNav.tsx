import Link from "next/link";
import { buttonClassName } from "@/shared/components/ui/Button";

type CommunityArticleNavProps = {
  listHref: string;
  /** 윗글(목록에서 위 = 더 최근 글) 주소. 없으면 흐리게 */
  newerHref: string | null;
  /** 아랫글(목록에서 아래 = 더 예전 글) 주소. 없으면 흐리게 */
  olderHref: string | null;
};

const arrowClassName = "peer flex size-10 items-center justify-center rounded-full";

/** ▲윗글 / ▼아랫글 버튼과 말풍선. 갈 글이 없으면 흐리게 */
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
  const tipText = href ? label : `${label} 없음`;

  return (
    <span className="relative inline-flex">
      {href ? (
        <Link
          href={href}
          aria-label={label}
          className={`${arrowClassName} text-ink transition-[background-color,scale] duration-160 hover:bg-subtle active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
        >
          {icon}
        </Link>
      ) : (
        <span role="img" aria-label={tipText} className={`${arrowClassName} text-muted/40`}>
          {icon}
        </span>
      )}

      {/* 말풍선: 마우스를 올리거나 키보드로 오면 위에 "윗글" / "아랫글" */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-[opacity,translate] duration-150 ease-out peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100 motion-reduce:translate-y-0"
      >
        {tipText}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-primary" />
      </span>
    </span>
  );
}

/** 본문 아래 오른쪽: 목록 · ▲윗글 · ▼아랫글 */
export default function CommunityArticleNav({
  listHref,
  newerHref,
  olderHref,
}: CommunityArticleNavProps) {
  return (
    <nav aria-label="글 이동" className="flex items-center gap-2">
      <Link href={listHref} className={buttonClassName({ variant: "outline" })}>
        목록
      </Link>
      <PostArrow href={newerHref} direction="up" label="윗글" />
      <PostArrow href={olderHref} direction="down" label="아랫글" />
    </nav>
  );
}
