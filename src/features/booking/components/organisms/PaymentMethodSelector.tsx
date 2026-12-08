import type { BookingPaymentMethod } from "@/features/booking/types/booking";

type PaymentMethodSelectorProps = {
  /** 현재 선택된 결제수단. 선택 전에는 null */
  value: BookingPaymentMethod | null;
  /** 사용자가 결제수단을 선택하면 상위 컴포넌트에 전달 */
  onChange: (method: BookingPaymentMethod) => void;
};

// DDL에 정의된 결제수단만 제공합니다. 가상계좌는 결제 연결 전이라 고를 수 없게 둡니다.
const paymentMethods: {
  value: BookingPaymentMethod;
  label: string;
  description: string;
  disabled?: boolean;
}[] = [
  {
    value: "CARD",
    label: "신용·체크카드",
    description: "토스페이먼츠 결제창에서 카드로 결제해요.",
  },
  {
    value: "VIRTUAL_ACCOUNT",
    label: "가상계좌 (준비 중)",
    description: "가상계좌 결제는 준비 중이에요.",
    disabled: true,
  },
];

/**
 * 결제수단 선택 Organism
 * - 결제수단 선택 UI만 담당합니다.
 * - 실제 결제 요청 및 PG 연동은 담당하지 않습니다.
 */
export default function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  return (
    <section aria-labelledby="payment-method-title">
      <h2 id="payment-method-title" className="text-xl font-section-title font-normal text-ink">
        결제수단
      </h2>

      <p className="font-section-description mt-2 text-sm text-muted">
        원하는 결제수단을 선택해 주세요.
      </p>

      <fieldset className="mt-5 space-y-3">
        <legend className="sr-only">결제수단 선택</legend>

        {paymentMethods.map((method) => {
          const isSelected = value === method.value;

          return (
            <label
              key={method.value}
              className={`flex items-start gap-4 rounded-lg border p-5 transition-colors ${
                method.disabled
                  ? "cursor-not-allowed border-border bg-white opacity-60"
                  : isSelected
                    ? "cursor-pointer border-primary bg-subtle"
                    : "cursor-pointer border-border bg-white hover:border-primary"
              }`}
            >
              <input
                type="radio"
                name="booking-payment-method"
                value={method.value}
                checked={isSelected}
                disabled={method.disabled}
                onChange={() => onChange(method.value)}
                className="mt-1 h-4 w-4 accent-primary"
              />

              <span className="min-w-0">
                <span className="block font-bold text-ink">{method.label}</span>

                <span className="mt-1 block text-sm leading-6 text-muted">
                  {method.description}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </section>
  );
}
