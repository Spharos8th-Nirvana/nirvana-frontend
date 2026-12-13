import type { BookingPaymentMethod, BookingSelection } from "@/features/booking/types/booking";
import { formatWon } from "@/shared/utils/format";
import Button from "@/shared/components/ui/Button";

type PaymentSummaryProps = {
  /** 1단계에서 선택한 예약 및 금액 정보 */
  selection: BookingSelection;
  /** 현재 선택한 결제수단. 선택 전에는 null */
  paymentMethod: BookingPaymentMethod | null;
  /** 결제하기 버튼 클릭 시 상위 Template에 전달 */
  onSubmit: () => void;
  /** 예약 신청·결제 준비·결제창 여는 중 (버튼 잠금) */
  pending: boolean;
  /** 예약 신청·결제 준비가 실패했을 때 표시할 안내 메시지 */
  noticeMessage: string | null;
};

/**
 * 결제 금액 및 결제 버튼 Organism
 * - 인원별 금액과 최종 결제 금액을 표시합니다.
 * - 카드 결제를 선택한 경우에만 버튼을 활성화합니다. (가상계좌는 준비 중)
 * - 예약 신청·결제 요청은 상위 Template이 합니다. 이 영역은 보여 주기만 합니다.
 */
export default function PaymentSummary({
  selection,
  paymentMethod,
  onSubmit,
  pending,
  noticeMessage,
}: PaymentSummaryProps) {
  // 성인과 청소년의 인원별 금액을 계산합니다.
  const adultTotal = selection.adultPrice * selection.adultCount;
  const youthTotal = selection.youthPrice * selection.youthCount;

  return (
    <section
      aria-labelledby="payment-summary-title"
      className="rounded-lg border border-border bg-white p-6"
    >
      <h2 id="payment-summary-title" className="text-xl font-section-title font-normal text-ink">
        결제 금액
      </h2>

      {/* 인원별 프로그램 금액 */}
      <dl className="mt-6 space-y-4 border-b border-border pb-5 text-sm">
        {selection.adultCount > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">
              성인 {selection.adultCount}명
              <span className="mt-1 block text-xs">
                {formatWon(selection.adultPrice)} × {selection.adultCount}
              </span>
            </dt>
            <dd className="font-medium text-ink">{formatWon(adultTotal)}</dd>
          </div>
        )}

        {selection.youthCount > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">
              청소년 {selection.youthCount}명
              <span className="mt-1 block text-xs">
                {formatWon(selection.youthPrice)} × {selection.youthCount}
              </span>
            </dt>
            <dd className="font-medium text-ink">{formatWon(youthTotal)}</dd>
          </div>
        )}
      </dl>

      {/* 서버에서 전달받은 최종 금액을 그대로 표시합니다. */}
      <div className="flex items-center justify-between gap-4 pt-5">
        <span className="font-bold text-ink">최종 결제 금액</span>
        <strong className="text-2xl font-bold text-primary">
          {formatWon(selection.totalPrice)}
        </strong>
      </div>

      {/* 카드 결제를 선택해야 결제하기 버튼이 활성화됩니다. */}
      <Button
        size="lg"
        onClick={onSubmit}
        disabled={paymentMethod !== "CARD" || pending}
        aria-busy={pending}
        className="mt-6 w-full"
      >
        {pending ? "결제창을 여는 중…" : "결제하기"}
      </Button>

      {/* 예약 신청·결제 준비 실패 안내 */}

      {noticeMessage && (
        <p
          className="mt-3 rounded-md bg-subtle px-3 py-3 text-sm leading-6 text-ink"
          role="status"
          aria-live="polite"
        >
          {noticeMessage}
        </p>
      )}

      <p className="mt-3 text-center text-xs text-muted">
        결제하기를 누르면 결제를 기다리는 예약이 만들어지고, 결제창이 열려요.
      </p>
    </section>
  );
}
