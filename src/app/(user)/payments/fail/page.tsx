import type { Metadata } from "next";
import PaymentResult from "@/features/booking/components/organisms/PaymentResult";
import {
  getPaymentFailMessage,
  parsePaymentFailParams,
} from "@/features/booking/utils/payment-params";

export const metadata: Metadata = {
  title: "결제 실패",
  robots: { index: false },
};

type PaymentFailPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Toss 결제창에서 결제가 취소되거나 실패하면 오는 화면 */
export default async function PaymentFailPage({ searchParams }: PaymentFailPageProps) {
  const { code, orderId } = parsePaymentFailParams(await searchParams);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[480px] px-6 py-16 md:py-24">
        <PaymentResult
          status="failed"
          title="결제가 완료되지 않았어요"
          description={getPaymentFailMessage(code)}
          rows={[
            ...(orderId ? [{ label: "주문번호", value: orderId }] : []),
            { label: "오류 코드", value: code },
          ]}
        />
      </div>
    </main>
  );
}
