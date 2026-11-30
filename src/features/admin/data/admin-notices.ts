/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-notices.ts
 * 화면: 관리자 공지 관리 (/admin/notices) 공지 목록 표에 보여 줄 "임시" 공지 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 공지 8개입니다. 모양은 types/admin-notice.ts 의 AdminNotice 를 따릅니다.
 * - 제목은 지어낸 예시입니다.
 *
 * [어떻게 섞었나] — Figma 표와 같은 비율
 * - 고정 2개 (하나는 종료일 있음, 하나는 계속 고정)
 * - 게시 상태: 게시 5 · 예약 1 · 임시저장 1 · 숨김 1
 *
 * [작동 순서]
 * 1) 페이지가 adminNotices 를 가져와 묶음 부품(AdminNoticesTemplate)에 넘겨줍니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNotice 타입 (types/admin-notice.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/admin/notices/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminNotice 모양만 가져옵니다
import type { AdminNotice } from "@/features/admin/types/admin-notice";

// 공지 8개 (작성일이 늦은 것이 앞)
export const adminNotices: AdminNotice[] = [
  // ① 게시 · 고정 (종료일 있음)
  {
    id: "notice-008",
    title: "12월 템플스테이 예약 오픈 안내",
    status: "PUBLISHED",
    hidden: false,
    pinned: true,
    pinnedUntil: "2026.12.31",
    createdAt: "2026.11.30",
  },
  // ② 예약 공개 (12월 1일 오전 9시 공개 예정)
  {
    id: "notice-007",
    title: "연말 시스템 점검 일정 안내",
    status: "SCHEDULED",
    hidden: false,
    pinned: false,
    scheduledAt: "2026.12.01 09:00",
    createdAt: "2026.11.29",
  },
  // ③ 게시 · 고정 (종료일 없음 → 계속 고정)
  {
    id: "notice-006",
    title: "예약 취소·환불 규정 안내",
    status: "PUBLISHED",
    hidden: false,
    pinned: true,
    createdAt: "2026.11.27",
  },
  // ④ 임시저장
  {
    id: "notice-005",
    title: "(작성 중) 겨울 프로그램 소개",
    status: "DRAFT",
    hidden: false,
    pinned: false,
    createdAt: "2026.11.26",
  },
  // ⑤ 게시
  {
    id: "notice-004",
    title: "사찰 체험 이용 시 지켜 주세요",
    status: "PUBLISHED",
    hidden: false,
    pinned: false,
    createdAt: "2026.11.24",
  },
  // ⑥ 숨김 (게시였다가 숨김)
  {
    id: "notice-003",
    title: "11월 이벤트 당첨자 발표",
    status: "PUBLISHED",
    hidden: true,
    pinned: false,
    createdAt: "2026.11.20",
  },
  // ⑦ 게시
  {
    id: "notice-002",
    title: "개인정보 처리방침 변경 안내",
    status: "PUBLISHED",
    hidden: false,
    pinned: false,
    createdAt: "2026.11.15",
  },
  // ⑧ 게시
  {
    id: "notice-001",
    title: "NIRVANA 서비스 오픈 안내",
    status: "PUBLISHED",
    hidden: false,
    pinned: false,
    createdAt: "2026.11.01",
  },
];
