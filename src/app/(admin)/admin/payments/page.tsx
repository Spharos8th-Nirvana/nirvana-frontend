/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/payments/page.tsx
 * 화면: 관리자 결제·환불 (브라우저 주소 /admin/payments)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin/payments 에 들어왔을 때 보는 "결제·환불" 페이지입니다.
 * - "조립만" 합니다: 제목 + 요약 카드(AdminPaymentSummaryCards) + 검색줄(AdminPaymentSearchBar)
 *   + 내역 표·거래 상세 묶음(AdminPaymentsTemplate)
 * - 관리자는 결제·환불 현황을 **조회만** 합니다. (Figma 메모 "결제·환불 현황 조회 (중)")
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/admin/payments/page.tsx  →  /admin/payments
 * - 사이드바 "결제·환불" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "결제·환불" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 거래 8건(adminPayments)을 요약 카드와 묶음 부품에 똑같이 넘김 → 카드 숫자와 표가 항상 맞음
 * 3) 탭 제목 "결제·환불 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPaymentSummaryCards (organisms), AdminPaymentSearchBar (molecules),
 *   AdminPaymentsTemplate (templates), adminPayments (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /admin/payments)
 * - 본보기: src/app/(admin)/admin/operators/temples/page.tsx (#37 — 요약 카드 + 검색줄 + 표)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminPaymentsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 요약 카드 4장
import { AdminPaymentSummaryCards } from "@/features/admin/components/organisms/AdminPaymentSummaryCards";
// 검색줄 (모양만)
import { AdminPaymentSearchBar } from "@/features/admin/components/molecules/AdminPaymentSearchBar";
// 내역 표 + 거래 상세 묶음 (유일한 Client Component)
import { AdminPaymentsTemplate } from "@/features/admin/components/templates/AdminPaymentsTemplate";
// 임시 거래 8건
import { adminPayments } from "@/features/admin/data/admin-payments";

// 탭 제목: "결제·환불 | NIRVANA"
export const metadata: Metadata = {
  title: "결제·환불",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminPaymentsPage() {
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "결제·환불") */}
      <h1 className="text-display-30 font-bold text-ink">결제·환불</h1>

      {/* 요약 카드 4장 (임시 데이터에서 셈) */}
      <AdminPaymentSummaryCards payments={adminPayments} />

      {/* 검색줄 (모양만) */}
      <AdminPaymentSearchBar />

      {/* 내역 표 + 거래 상세. 같은 목록을 넘겨 카드와 숫자가 맞음 */}
      <AdminPaymentsTemplate payments={adminPayments} />
    </main>
  );
}
