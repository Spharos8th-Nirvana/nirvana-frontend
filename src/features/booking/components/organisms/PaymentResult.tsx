import Link from "next/link";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

type PaymentResultProps = {
  status: "succeeded" | "pending" | "failed";
  title: string;
  description: string;
  rows?: { label: string; value: string }[];
};

/** 보조 링크 버튼 (홈으로) */
const secondaryLinkClass =
  "inline-flex items-center justify-center rounded-full border border-border bg-white px-6 py-4 font-bold text-ink transition-colors hover:border-primary hover:bg-subtle";

const statusIcons = {
  succeeded: { symbol: "✓", className: "bg-action text-primary" },
  pending: { symbol: "…", className: "bg-action text-primary" },
  failed: { symbol: "!", className: "bg-subtle text-ink" },
};

/**
 * 결제창에서 돌아온 뒤 보여 주는 결과 영역.
 * 성공 화면(`/payments/success`)과 실패 화면(`/payments/fail`)이 함께 씁니다.
 */
export default function PaymentResult({
  status,
  title,
  description,
  rows = [],
}: PaymentResultProps) {
  const icon = statusIcons[status];

  return (
    <section aria-labelledby="payment-result-title" className="text-center">
      <p
        aria-hidden="true"
        className={`mx-auto flex size-16 items-center justify-center rounded-full text-2xl font-bold ${icon.className}`}
      >
        {icon.symbol}
      </p>
      <h1 id="payment-result-title" className="mt-8 text-2xl font-bold text-ink">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted">{description}</p>

      {rows.length > 0 && (
        <dl className="mt-8 divide-y divide-border rounded-lg border border-border bg-white px-5 text-left text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex gap-4 py-4">
              <dt className="w-20 shrink-0 text-muted">{row.label}</dt>
              <dd className="min-w-0 break-all font-medium text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <Link href="/mypage" className={`${primaryButtonClassName} flex-1`}>
          예약 내역 보기
        </Link>
        <Link href="/" className={`${secondaryLinkClass} flex-1`}>
          홈으로
        </Link>
      </div>
    </section>
  );
}
