/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminPaymentSearchBar.tsx
 * 화면: 관리자 결제·환불 (/admin/payments) 요약 카드 아래의 "검색줄"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 거래를 찾는 검색줄입니다: 결제·예약 번호 / 거래 유형 ▼ / 거래 상태 ▼ / 결제 수단 ▼ / [검색]
 * - "모양만"입니다. 골라도 표가 바뀌지 않는 것이 정상입니다. (API 확정 후 별도 Issue)
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 흰 카드 안에 Figma 순서·글자 그대로. Figma 는 빈 칸으로 그렸지만 값이 정해진 세 칸은 선택칸(▼)으로 (판단)
 *
 * [값의 출처]
 * - 선택지 글자는 types/admin-payment.ts 의 이름표 목록에서 만듦 → 표 배지와 항상 같음
 * - 거래 상태 선택지는 임시 값 (DDL 에 목록 없음)
 *
 * [작동 순서]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [작동 순서]를 채움. 코드 줄은 그대로.
 * 1) 결제·환불 페이지가 요약 카드 아래에 이 검색줄을 놓습니다.
 * 2) 번호 입력칸과 선택칸(거래 유형, 거래 상태, 결제 수단)을 그립니다.
 * 3) [검색]을 눌러도 표는 바뀌지 않습니다. 거르는 동작은 API 확정 후입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (팀 공용, 쓰기만), 이름표 목록 3개와 그 타입 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/admin/payments/page.tsx
 * - 본보기: molecules/AdminBookingSearchBar.tsx (#41)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸·버튼
import SelectField from "@/shared/components/ui/SelectField";
import Button from "@/shared/components/ui/Button";
// 이름표 목록 3개 (거래 유형·거래 상태·결제 수단)
import {
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminTransactionTypeLabels,
} from "@/features/admin/types/admin-payment";

// 이름표 목록(Record) 하나를 [전체, …] 선택지 목록으로 바꾸는 작은 함수
// Object.entries: { PAID: "결제 완료", … } → [["PAID", "결제 완료"], …] 처럼 짝 목록으로 바꿔 줌
const toOptions = (labels: Record<string, string>) => [
  { value: "", label: "전체" },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

// 선택칸 3개 (Figma 순서). id = 이름표와 칸을 잇는 값, label = 칸 이름, options = 선택지
const selectFields = [
  // 거래 유형: 전체 / 결제 / 환불
  { id: "admin-payment-type", label: "거래 유형", options: toOptions(adminTransactionTypeLabels) },
  // 거래 상태: 전체 / 결제 완료 / 입금 대기 / 환불 완료 / 결제 실패 / 중복 환불 (임시)
  { id: "admin-payment-status", label: "거래 상태", options: toOptions(adminPaymentStatusLabels) },
  // 결제 수단: 전체 / 카드 / 가상계좌
  { id: "admin-payment-method", label: "결제 수단", options: toOptions(adminPaymentMethodLabels) },
];

// 이름 붙여 내보내기
export function AdminPaymentSearchBar() {
  return (
    // 흰 카드 상자: 가로로, 좁으면 다음 줄로, 아래쪽 맞춤, 사이 16px
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5">
      {/* ── 결제·예약 번호 입력칸 ── 남는 너비를 가장 많이, 최소 176px */}
      <div className="flex min-w-44 flex-1 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "결제·예약 번호") */}
        <label htmlFor="admin-payment-number" className="text-label-13 text-muted">
          결제·예약 번호
        </label>
        {/* 검색용 입력칸 */}
        <input
          id="admin-payment-number"
          type="search"
          placeholder="예: P-0001 / R-0001"
          className="h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── 선택칸 3개 ── 같은 모양이라 목록 하나를 .map() 으로 그림, 각 160px */}
      {selectFields.map((field) => (
        <div key={field.id} className="flex w-40 flex-col gap-2">
          {/* 칸 이름표 */}
          <label htmlFor={field.id} className="text-label-13 text-muted">
            {field.label}
          </label>
          {/* 처음에는 "전체" */}
          <SelectField id={field.id} defaultValue="">
            {field.options.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
      ))}

      {/* ── 검색 버튼 ── 모양만 */}
      <Button className="h-12 py-0">검색</Button>
    </div>
  );
}
