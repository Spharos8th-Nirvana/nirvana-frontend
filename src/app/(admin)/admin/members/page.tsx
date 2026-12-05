/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/members/page.tsx
 * 화면: 관리자 회원 관리 (브라우저 주소 /admin/members)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin/members 에 들어왔을 때 보는 "회원 관리" 페이지입니다.
 * - 팀 규칙대로 이 파일은 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 검색줄(AdminMemberSearchBar) + 회원 표(AdminMemberTable) 를 차례로 놓습니다.
 * - Issue #17 범위: 목록 부분만. 오른쪽 "이용 제한 / 해제" 칸은 다음 Issue 입니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/admin/members/page.tsx  →  /admin/members
 *     (괄호 폴더 (admin) 는 주소에 나오지 않음, 폴더 이름 members 가 주소가 됨)
 *
 * [작동 순서]
 * 1) 사용자가 사이드바에서 "회원 관리"를 누르거나 /admin/members 를 입력합니다.
 * 2) Next.js가 바깥 틀부터 조립합니다.
 *      src/app/layout.tsx (루트) → src/app/(admin)/layout.tsx (사이드바 틀) → 이 파일
 * 3) 사이드바의 AdminSidebarLink 가 지금 주소(/admin/members)를 보고 "회원 관리" 메뉴를 강조합니다. (#15)
 * 4) 이 파일이 임시 데이터 adminMembers 를 가져와 AdminMemberTable 에 넘겨줍니다.
 * 5) 브라우저 탭 제목은 metadata 로 "회원 관리 | NIRVANA" 가 됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminMemberSearchBar (src/features/admin/components/molecules/AdminMemberSearchBar.tsx — 검색줄)
 *     AdminMemberTable (src/features/admin/components/organisms/AdminMemberTable.tsx — 회원 표)
 *     adminMembers (src/features/admin/data/admin-members.ts — 임시 회원 8명, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /admin/members)
 * - 본보기: src/app/(admin)/admin/page.tsx (대시보드, 같은 제목 모양)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 조립만 하고 클릭 동작이 없기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 부품 (molecules)
import { AdminMemberSearchBar } from "@/features/admin/components/molecules/AdminMemberSearchBar";
// 회원 표 부품 (organisms)
import { AdminMemberTable } from "@/features/admin/components/organisms/AdminMemberTable";
// 임시 회원 데이터 8명
import { adminMembers } from "@/features/admin/data/admin-members";

// 브라우저 탭 제목: 루트의 template("%s | NIRVANA") 과 합쳐져 "회원 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "회원 관리",
};

// export default: page.tsx 의 대표 함수 = 이 주소의 화면
// 이름 AdminMembersPage: Admin + 화면 이름 + Page
export default function AdminMembersPage() {
  return (
    // main: 본문 영역. p-8: 안쪽 여백 32px (대시보드와 같음)
    // flex flex-col gap-6: 제목 → 검색줄 → 표를 위에서 아래로, 사이 간격 24px
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (대시보드와 같은 크기·굵기·색) */}
      <h1 className="text-display-30 font-bold text-ink">회원 관리</h1>

      {/* 검색줄 (모양만) */}
      <AdminMemberSearchBar />

      {/* 회원 표: members 라는 이름으로 임시 데이터 8명을 넘겨줌 */}
      <AdminMemberTable members={adminMembers} />
    </main>
  );
}
