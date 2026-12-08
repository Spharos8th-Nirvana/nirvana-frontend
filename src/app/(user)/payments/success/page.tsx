import type { Metadata } from "next";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { confirmPayment, getPaymentDetail } from "@/features/booking/api/payment-api";
import PaymentResult from "@/features/booking/components/organisms/PaymentResult";
import type { PaymentStatus, PaymentSuccessParams } from "@/features/booking/types/payment";
import { parsePaymentSuccessParams } from "@/features/booking/utils/payment-params";
import {
  getConfirmErrorView,
  getPaymentStatusView,
  PENDING_PAYMENT_STATUSES,
  type PaymentResultView,
} from "@/features/booking/utils/payment-result";
import { formatWon } from "@/shared/utils/format";

export const metadata: Metadata = {
  title: "결제 확인",
  robots: { index: false },
};

type PaymentSuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * 결제 승인을 요청하고 결과 화면 문구를 고릅니다.
 * 같은 paymentKey로 다시 요청하면 백엔드가 처음 결과를 돌려주므로, 새로 고침해도 두 번 결제되지 않습니다.
 * 결과를 아직 모르면(APPROVING·UNKNOWN) 결제 상세를 한 번 더 확인합니다.
 * Toss의 orderId가 곧 우리 결제 번호(paymentUuid)라서 승인 API 주소에 그대로 씁니다.
 */
async function approvePayment(params: PaymentSuccessParams): Promise<PaymentResultView> {
  const paymentUuid = params.orderId;
  try {
    const confirmed = await confirmPayment(paymentUuid, {
      paymentKey: params.paymentKey,
      orderId: params.orderId,
      amount: params.amount,
    });

    let status: PaymentStatus = confirmed.status;
    if (PENDING_PAYMENT_STATUSES.includes(status)) {
      try {
        status = (await getPaymentDetail(paymentUuid)).status;
      } catch {
        // 다시 확인하지 못해도 "확인 중" 화면을 보여 줍니다.
      }
    }
    return getPaymentStatusView(status);
  } catch (error) {
    // 서버 터미널에만 남깁니다. (paymentKey·서버 주소는 남기지 않음)
    console.error(
      "[payment] 결제를 승인하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return getConfirmErrorView(
      error instanceof ApiError ? { status: error.status, code: error.code } : null,
    );
  }
}

/** Toss 결제창 인증이 끝나면 오는 화면. 여기서 백엔드 카드 승인 API를 불러야 결제가 끝납니다. */
export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const params = parsePaymentSuccessParams(await searchParams);

  if (!params) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-[480px] px-6 py-16 md:py-24">
          <PaymentResult
            status="failed"
            title="결제 정보를 확인할 수 없어요"
            description="결제창에서 돌아온 정보가 올바르지 않아요. 예약 내역에서 결제 상태를 확인해 주세요."
          />
        </div>
      </main>
    );
  }

  const view = (await getAccessToken())
    ? await approvePayment(params)
    : getConfirmErrorView({ status: 401 });

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[480px] px-6 py-16 md:py-24">
        <PaymentResult
          status={view.status}
          title={view.title}
          description={view.description}
          rows={[
            { label: "주문번호", value: params.orderId },
            { label: "결제 금액", value: formatWon(params.amount) },
          ]}
        />
      </div>
    </main>
  );
}
