/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/programs/page.tsx
 * 화면: 관리자 프로그램 관리 (브라우저 주소 /admin/programs)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin/programs 에 들어왔을 때 보는 "프로그램 관리" 페이지입니다. (Issue #40)
 * - 팀 규칙대로 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 검색줄(AdminProgramSearchBar) + 목록·조치·회차 묶음(AdminProgramsTemplate)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/admin/programs/page.tsx  →  /admin/programs
 * - 사이드바 "프로그램 관리" 메뉴의 주소와 같습니다 (AdminSidebar.tsx). 이 파일이 생기기 전에는 그 메뉴가 404 였습니다.
 *
 * [작동 순서]
 * 1) 사용자가 사이드바 "프로그램 관리"를 누르거나 /admin/programs 를 입력합니다.
 * 2) Next.js 가 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립합니다.
 * 3) 사이드바가 지금 주소를 보고 "프로그램 관리"를 강조합니다. (#15)
 * 4) 이 파일이 임시 데이터 adminPrograms(8개)를 묶음 부품에 넘깁니다.
 * 5) 탭 제목은 "프로그램 관리 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgramSearchBar (molecules), AdminProgramsTemplate (templates),
 *   adminPrograms (data/admin-programs.ts — 임시 데이터, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /admin/programs)
 * - 본보기: src/app/(admin)/admin/members/page.tsx (같은 제목 모양·여백)
 *
 * [Server Component]
 * - 'use client' 없음. 조립만 합니다. 클릭 반응은 AdminProgramsTemplate 안에서만 브라우저로 동작합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (모양만)
import { AdminProgramSearchBar } from "@/features/admin/components/molecules/AdminProgramSearchBar";
// 목록 + 운영 상태 조치 + 회차 현황 묶음 (유일한 Client Component)
import { AdminProgramsTemplate } from "@/features/admin/components/templates/AdminProgramsTemplate";
// 임시 프로그램 데이터 8개
import { adminPrograms } from "@/features/admin/data/admin-programs";

// 브라우저 탭 제목: 루트 template("%s | NIRVANA") 과 합쳐져 "프로그램 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "프로그램 관리",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminProgramsPage() {
  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로 쌓기(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "프로그램 관리") */}
      <h1 className="text-display-30 font-bold text-ink">프로그램 관리</h1>

      {/* 검색줄 (모양만) */}
      <AdminProgramSearchBar />

      {/* 목록·조치·회차 묶음. 임시 데이터 8개를 넘김 */}
      <AdminProgramsTemplate programs={adminPrograms} />
    </main>
  );
}
