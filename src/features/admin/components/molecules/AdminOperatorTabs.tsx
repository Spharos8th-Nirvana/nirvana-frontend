/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminOperatorTabs.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/admin/operators) 제목 바로 아래의 "탭 줄" [운영자 신청] [등록 사찰]
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 한 화면 안에서 "운영자 신청"과 "등록 사찰" 두 내용을 나눠 보여 주는 탭 줄입니다. (공책의 색인 견출지)
 * - 이번 Issue #20 에서는 [운영자 신청] 탭 내용만 만들기 때문에:
 *     [운영자 신청] = 지금 보고 있는 탭 (진한 글자 + 아래 굵은 밑줄)
 *     [등록 사찰]   = 흐린 글자. 눌러도 아무 일이 없습니다 (다음 Issue 에서 연결)
 * - 나중에 등록 사찰 탭을 만들 때 이 파일만 고치면 되도록 따로 떼어 둔 부품입니다.
 *
 * [왜 molecules 인가]
 * - 탭 글자 두 개를 "화면 나누기"라는 하나의 역할로 묶은 작은 부품이라 molecules 에 둡니다. (features/README.md)
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리" (refs\4. 운영자 및 사찰 관리.png)]
 * - 제목 "운영자 및 사찰 관리" 아래에 [운영자 신청] [등록 사찰] 이 왼쪽부터 가로로 놓입니다.
 * - 탭 줄 아래로 가는 회색 선이 화면 가로 끝까지 이어지고, 고른 탭 아래에만 진한 굵은 밑줄이 있습니다.
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/admin/operators/page.tsx — 파일 8)가 제목 아래에 이 부품을 놓습니다.
 * 2) 아래 tabs 목록을 .map() 으로 하나씩 꺼내 탭 글자를 그립니다.
 * 3) isCurrent 가 true 인 탭(운영자 신청)만 진한 글자 + 밑줄로 그립니다.
 * 4) 지금은 클릭에 반응하는 코드가 없습니다. (모양만)
 *
 * [연결점]
 * - 가져다 쓰는 것: 없음 (HTML 태그와 팀 디자인 이름만 씀)
 * - 이 부품을 부르는 곳: src/app/(admin)/admin/operators/page.tsx (파일 8)
 * - 쓰는 디자인 이름(globals.css 에 이미 있는 것만): border-border, border-ink, text-ink, text-muted, text-body-15
 * - 다음 Issue(등록 사찰 탭): [등록 사찰]을 눌렀을 때 바뀌도록 이 파일을 고칠 예정 (주소를 나눌지, 화면 안에서 바꿀지는 그때 결정)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 지금은 누르는 동작이 없어서 서버에서 그려도 됩니다. (팀 규칙: Server Component 가 기본)
 * ─────────────────────────────────────────────────────────────
 */

// 탭 목록. 화면에 보일 글자(label)와 "지금 보고 있는 탭인지"(isCurrent)를 짝지어 둡니다.
// 탭이 늘거나 순서가 바뀌면 이 목록만 고치면 됩니다.
const tabs = [
  // 이번 Issue #20 에서 만드는 탭 → 지금 보고 있는 탭
  { label: "운영자 신청", isCurrent: true },
  // 다음 Issue 에서 만드는 탭 → 지금은 글자만
  { label: "등록 사찰", isCurrent: false },
];

// 이름 붙여 내보내기: 페이지에서 import { AdminOperatorTabs } 로 가져다 씁니다.
export function AdminOperatorTabs() {
  return (
    // nav: "이 화면 안에서 이동하는 메뉴 묶음"이라는 뜻의 태그 (화면 읽기 프로그램이 메뉴로 알아들음)
    // aria-label: 화면 읽기 프로그램(시각장애인용)에 "운영자 및 사찰 관리 탭"이라고 읽어 주는 이름표
    // border-b border-border: 탭 줄 아래 가는 회색 선 (Figma 처럼 가로 끝까지)
    <nav aria-label="운영자 및 사찰 관리 탭" className="border-b border-border">
      {/* ul: 목록 태그. flex: 탭을 가로로 나란히, gap-2: 탭 사이 8px */}
      <ul className="flex gap-2">
        {/* .map(): tabs 목록을 하나씩 꺼내 탭 한 칸(<li>)으로 만듭니다 */}
        {/* key: React가 줄을 구분하는 이름표 (겹치지 않는 label 을 씀) */}
        {tabs.map((tab) => (
          <li key={tab.label}>
            {/* span: 글자 상자. 아직 누르는 기능이 없어서 버튼·링크가 아닌 span 으로 둡니다 */}
            {/* (버튼처럼 생겼는데 눌러도 아무 일이 없으면 사용자가 헷갈리므로, 링크·버튼 태그를 쓰지 않음) */}
            {/* aria-current="page": 지금 보고 있는 탭이라고 화면 읽기 프로그램에 알려 줌. 아닌 탭은 undefined(속성 없음) */}
            {/* -mb-px: 아래로 1px 내려서, 밑줄이 nav 의 회색 선 위에 겹쳐 보이게 함 (Figma 처럼 선 하나로 보임) */}
            {/* inline-block px-5 py-3: 글자 주변 여백 (좌우 20px, 위아래 12px) */}
            {/* text-body-15: 팀 글자 크기 15px */}
            {/* 지금 탭: border-b-2 border-ink(진한 굵은 밑줄) + text-ink(진한 글자) + font-semibold(조금 굵게) */}
            {/* 다른 탭: border-transparent(밑줄 자리만 있고 투명 → 높이가 같아짐) + text-muted(흐린 글자) */}
            <span
              aria-current={tab.isCurrent ? "page" : undefined}
              className={
                tab.isCurrent
                  ? "-mb-px inline-block border-b-2 border-ink px-5 py-3 text-body-15 font-semibold text-ink"
                  : "-mb-px inline-block border-b-2 border-transparent px-5 py-3 text-body-15 text-muted"
              }
            >
              {/* 탭 글자 (운영자 신청 / 등록 사찰) */}
              {tab.label}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
