/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-faqs.ts
 * 화면: 관리자 FAQ 관리 (/admin/faqs) 두 표에 보여 줄 "임시" FAQ 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 FAQ 9개입니다. 모양은 types/admin-faq.ts 의 AdminFaq 를 따릅니다.
 * - 질문은 지어낸 예시입니다.
 *
 * [어떻게 섞었나] — Figma 와 같은 비율
 * - 게시 7개 (그중 고정 2개) · 숨김 2개
 *
 * [작동 순서]
 * 1) 페이지가 adminFaqs 를 가져와 묶음 부품(AdminFaqsTemplate)에 넘겨줍니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaq 타입 (types/admin-faq.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/admin/faqs/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminFaq 모양만 가져옵니다
import type { AdminFaq } from "@/features/admin/types/admin-faq";

// FAQ 9개 (작성일이 늦은 것이 앞)
export const adminFaqs: AdminFaq[] = [
  // 고정 2개 (게시)
  {
    id: "faq-009",
    question: "예약은 언제까지 취소할 수 있나요?",
    pinned: true,
    createdAt: "2026.11.29",
    hidden: false,
  },
  {
    id: "faq-008",
    question: "가상계좌 입금 기한은 얼마나 되나요?",
    pinned: true,
    createdAt: "2026.11.28",
    hidden: false,
  },
  // 게시 5개
  {
    id: "faq-007",
    question: "템플스테이에 준비물이 있나요?",
    pinned: false,
    createdAt: "2026.11.27",
    hidden: false,
  },
  {
    id: "faq-006",
    question: "아이와 함께 참여할 수 있나요?",
    pinned: false,
    createdAt: "2026.11.25",
    hidden: false,
  },
  {
    id: "faq-005",
    question: "주차가 가능한가요?",
    pinned: false,
    createdAt: "2026.11.22",
    hidden: false,
  },
  {
    id: "faq-004",
    question: "외국인도 예약할 수 있나요?",
    pinned: false,
    createdAt: "2026.11.20",
    hidden: false,
  },
  {
    id: "faq-003",
    question: "후기는 어디에서 쓰나요?",
    pinned: false,
    createdAt: "2026.11.18",
    hidden: false,
  },
  // 숨김 2개 (예전 안내라 숨겨 둔 것)
  {
    id: "faq-002",
    question: "(지난 행사) 가을 이벤트 참여 방법",
    pinned: false,
    createdAt: "2026.10.30",
    hidden: true,
  },
  {
    id: "faq-001",
    question: "(바뀐 규정) 예전 환불 기준 안내",
    pinned: false,
    createdAt: "2026.10.15",
    hidden: true,
  },
];
