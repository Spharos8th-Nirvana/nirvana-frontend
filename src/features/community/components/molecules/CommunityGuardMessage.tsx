import Link from "next/link";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

/** 안내 아이콘 종류. lock: 로그인·권한, info: 없는 글·준비 안 됨·오류 */
type GuardIcon = "lock" | "info";

export type CommunityGuardAction = {
  href: string;
  label: string;
  /** 진한 버튼(가장 권하는 행동)인지. 한 카드에 하나만 둡니다. */
  primary?: boolean;
};

type CommunityGuardMessageProps = {
  icon?: GuardIcon;
  title: string;
  description: string;
  actions: CommunityGuardAction[];
};

const secondaryButtonClassName =
  "inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-4 font-bold text-ink-control transition-colors hover:border-primary hover:bg-subtle";

/**
 * 글쓰기·글 수정 화면을 열 수 없을 때 보이는 안내 카드
 * (로그인 필요, 남의 글, 없는 글, 서버 오류). 막는 일은 페이지의 서버 확인이 하고, 이 카드는 보여 주기만 합니다.
 */
export default function CommunityGuardMessage({
  icon = "info",
  title,
  description,
  actions,
}: CommunityGuardMessageProps) {
  return (
    <section
      aria-labelledby="community-guard-title"
      className="mx-auto my-8 max-w-md rounded-3xl bg-white px-6 py-10 text-center sm:my-16 sm:px-10"
    >
      <p
        aria-hidden="true"
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-action text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-7"
        >
          {icon === "lock" ? (
            <>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </>
          ) : (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8h.01M11 12h1v4h1" />
            </>
          )}
        </svg>
      </p>

      <h2 id="community-guard-title" className="mt-6 text-xl font-bold break-keep text-ink">
        {title}
      </h2>
      <p className="mt-2 text-sm break-keep text-muted">{description}</p>

      <div className="mt-8 flex flex-col-reverse justify-center gap-2 sm:flex-row">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className={action.primary ? primaryButtonClassName : secondaryButtonClassName}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
