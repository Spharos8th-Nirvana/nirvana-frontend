import type { Metadata } from "next";
import PaymentResult from "@/features/booking/components/organisms/PaymentResult";
import { parsePaymentSuccessParams } from "@/features/booking/utils/payment-params";
import { formatWon } from "@/shared/utils/format";

export const metadata: Metadata = {
  title: "결제 확인",
  robots: { index: false },
};

type PaymentSuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Toss 결제창 인증이 끝나면 오는 화면.
 * 결제는 백엔드 결제 승인 API를 불러야 끝나는데, 그 API가 아직 없어서 지금은 "승인 준비 중"만 보여 줍니다.
 */
export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const params = parsePaymentSuccessParams(await searchParams);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[480px] px-6 py-16 md:py-24">
        {params ? (
          <PaymentResult
            status="pending"
            title="결제 승인을 준비 중이에요"
            description="결제창 인증은 끝났지만, 승인 연결 전이라 아직 결제가 완료되지 않았어요."
            rows={[
              { label: "주문번호", value: params.orderId },
              { label: "결제 금액", value: formatWon(params.amount) },
            ]}
          />
        ) : (
          <PaymentResult
            status="failed"
            title="결제 정보를 확인할 수 없어요"
            description="결제창에서 돌아온 정보가 올바르지 않아요. 예약 내역에서 결제 상태를 확인해 주세요."
          />
        )}
      </div>
    </main>
  );
}
