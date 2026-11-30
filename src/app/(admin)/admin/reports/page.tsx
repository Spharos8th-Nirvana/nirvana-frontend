/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/reports/page.tsx
 * 화면: 관리자 신고 관리 (브라우저 주소 /admin/reports)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin/reports 에 들어왔을 때 보는 "신고 관리" 페이지입니다.
 * - "조립만" 합니다: 제목 + 검색줄 + 묶음 부품(대상별 표 · 신고 내역) + 최근 신고 표(묶음 부품의 children) + 규칙 안내
 * - 승인 과정이 없습니다: 누적 신고가 기준을 넘으면 자동 숨김, 관리자는 조회만 (Figma 메모)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/admin/reports/page.tsx  →  /admin/reports
 * - 사이드바 "신고 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "신고 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 대상 6개와 숨김 기준을 묶음 부품에, 같은 대상 목록을 최근 신고 표에 넘김
 * 3) 탭 제목 "신고 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportSearchBar (molecules), AdminReportsTemplate (templates), AdminRecentReportTable (organisms),
 *   adminReportTargets · adminReportThresholds (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /admin/reports)
 * - 본보기: src/app/(admin)/admin/payments/page.tsx (#44)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminReportsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (모양만)
import { AdminReportSearchBar } from "@/features/admin/components/molecules/AdminReportSearchBar";
// 대상별 표 + 신고 내역 묶음 (유일한 Client Component)
import { AdminReportsTemplate } from "@/features/admin/components/templates/AdminReportsTemplate";
// 최근 접수·처리된 신고 표 (서버 부품)
import { AdminRecentReportTable } from "@/features/admin/components/organisms/AdminRecentReportTable";
// 임시 데이터: 신고된 대상 6개, 유형별 숨김 기준
import { adminReportTargets, adminReportThresholds } from "@/features/admin/data/admin-reports";

// 탭 제목: "신고 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "신고 관리",
};

// 아래 규칙 안내 글 (Figma 아래 회색 메모 3줄을 화면용으로 줄임)
const ruleNotes = [
  "승인 과정 없음: 대상별 누적 신고 수가 숨김 기준을 넘으면 자동 숨김 (기준은 정책 관리에서 설정)",
  "신고 유형 6가지: 스팸·광고 / 욕설·비방 / 음란·선정적 내용 / 개인정보 노출 / 허위 정보 / 기타(직접 입력 사유 표시)",
  "신고 당시 내용은 작성자가 고치거나 지워도 남는 스냅샷. 전체 내용은 원문 보기로 확인",
];

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminReportsPage() {
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "신고 관리") */}
      <h1 className="text-display-30 font-bold text-ink">신고 관리</h1>

      {/* 검색줄 (모양만) */}
      <AdminReportSearchBar />

      {/* 대상별 표 + 신고 내역. 최근 신고 표는 children 으로 왼쪽 아래에 */}
      <AdminReportsTemplate targets={adminReportTargets} thresholds={adminReportThresholds}>
        <AdminRecentReportTable targets={adminReportTargets} />
      </AdminReportsTemplate>

      {/* 규칙 안내 (Figma 회색 메모) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
