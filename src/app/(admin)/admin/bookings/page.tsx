/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/bookings/page.tsx
 * 화면: 관리자 예약 관리 (브라우저 주소 /admin/bookings)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin/bookings 에 들어왔을 때 보는 "예약 관리" 페이지입니다.
 * - 팀 규칙대로 "조립만" 합니다: 제목 + 검색줄(AdminBookingSearchBar) + 전체 예약 표(AdminBookingTable)
 * - 관리자는 예약을 **조회만** 합니다. (Figma 메모: 승인 단계 없음, 결제 성공 시 바로 확정, 기한 초과 시 자동 취소)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/admin/bookings/page.tsx  →  /admin/bookings
 * - 사이드바 "예약 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 그 메뉴가 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "예약 관리"를 누르거나 /admin/bookings 를 입력합니다.
 * 2) 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립되고, 사이드바가 "예약 관리"를 강조합니다.
 * 3) 이 파일이 임시 예약 10건(adminBookings)을 표에 넘깁니다.
 * 4) 탭 제목은 "예약 관리 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBookingSearchBar (molecules), AdminBookingTable (organisms), adminBookings (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /admin/bookings)
 * - 본보기: src/app/(admin)/admin/operators/temples/page.tsx (#37, 조회만 하는 서버 화면)
 *
 * [Server Component]
 * - 'use client' 없음. 이 화면은 고르기·클릭 반응이 없어서 모든 부품이 서버 부품입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (모양만)
import { AdminBookingSearchBar } from "@/features/admin/components/molecules/AdminBookingSearchBar";
// 전체 예약 표
import { AdminBookingTable } from "@/features/admin/components/organisms/AdminBookingTable";
// 임시 예약 데이터 10건
import { adminBookings } from "@/features/admin/data/admin-bookings";

// 브라우저 탭 제목: "예약 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "예약 관리",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminBookingsPage() {
  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "예약 관리") */}
      <h1 className="text-display-30 font-bold text-ink">예약 관리</h1>

      {/* 검색줄 (모양만) */}
      <AdminBookingSearchBar />

      {/* 전체 예약 표. 임시 예약 10건을 넘김 */}
      <AdminBookingTable bookings={adminBookings} />
    </main>
  );
}
