/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/admin/page.tsx
 * 화면: 관리자 대시보드 (브라우저 주소 /admin)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /admin 에 들어왔을 때 가장 먼저 보는 "대시보드" 페이지입니다.
 * - 지금은 제목만 보여 주는 빈 틀입니다. (Issue #15 범위)
 *   통계 카드 같은 실제 내용은 다음 Issue에서 채웁니다.
 *
 * [주소가 정해지는 원리 — Next.js App Router 폴더 규칙]
 * - Next.js는 src/app 아래 "폴더 이름"을 그대로 주소로 씁니다.
 *     src/app/(admin)/admin/page.tsx  →  주소 /admin
 * - 괄호로 감싼 폴더 (admin) 는 "묶음 폴더"라서 주소에 나오지 않습니다.
 *   그래서 /(admin)/admin 이 아니라 /admin 이 됩니다.
 * - 폴더 안의 page.tsx 라는 이름의 파일만 "페이지"로 인정됩니다.
 *
 * [작동 순서]
 * 1) 사용자가 브라우저에 /admin 을 입력합니다.
 * 2) Next.js 서버가 이 파일을 찾아 AdminDashboardPage 함수를 실행합니다.
 * 3) 함수가 돌려준 화면(HTML)을 바깥 레이아웃들이 감싼 뒤 브라우저로 보냅니다.
 *      src/app/layout.tsx (루트: html·body·글꼴)
 *        └ src/app/(admin)/layout.tsx (관리자 틀·사이드바 — 다음 단계에서 만들 예정)
 *            └ 이 파일의 화면 (대시보드 제목)
 * 4) 브라우저 탭 제목은 아래 metadata 로 정해집니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: "next" 패키지의 Metadata 타입 (탭 제목 설정용)
 * - 이 파일을 부르는 것: Next.js (주소 /admin 으로 들어오면 자동으로 부름)
 * - 함께 동작하는 것: src/app/layout.tsx 의 title.template "%s | NIRVANA"
 *   → 여기서 정한 "대시보드"가 %s 자리에 들어가 "대시보드 | NIRVANA"가 됩니다.
 * - 쓰는 디자인 이름: text-display-30, text-ink (src/app/globals.css 에 팀이 정해 둔 값)
 *
 * [Server Component]
 * - 맨 위에 'use client' 가 없으므로 서버에서만 실행되는 Server Component 입니다.
 * - 클릭 같은 동작이 없어서 브라우저용 코드가 필요 없습니다. (팀 규칙: 서버 컴포넌트가 기본)
 * ─────────────────────────────────────────────────────────────
 */

// "next" 패키지에서 Metadata 라는 "모양(타입)"만 가져옵니다.
// import type 은 실제 코드가 아니라 모양 정보만 가져온다는 뜻입니다. (완성된 화면 코드에는 포함되지 않음)
import type { Metadata } from "next";

// metadata: 이 페이지의 정보(탭 제목 등)를 Next.js에 알려 주는 약속된 이름입니다.
// export 를 붙여야 Next.js가 이 값을 찾아 읽을 수 있습니다.
// ": Metadata" 는 "이 값은 Metadata 모양을 따른다"는 표시라서, 오타가 나면 미리 빨간 줄로 알려 줍니다.
export const metadata: Metadata = {
  // 탭 제목. 루트 레이아웃의 template("%s | NIRVANA")과 합쳐져 "대시보드 | NIRVANA"로 보입니다.
  title: "대시보드",
};

// export default: 이 파일의 "대표 함수"라는 뜻입니다. Next.js는 page.tsx 의 대표 함수를 화면으로 그립니다.
// 함수 이름 AdminDashboardPage: 팀 규칙대로 Admin + 화면 이름으로 지었습니다. (단어 첫 글자 대문자 = 컴포넌트)
export default function AdminDashboardPage() {
  // return ( ... ): 이 함수가 화면에 그릴 내용을 돌려줍니다. HTML처럼 생긴 이 문법을 JSX 라고 합니다.
  return (
    // <main>: 이 페이지의 "본문"이라는 뜻의 태그입니다. (화면 읽기 프로그램도 본문으로 인식)
    // className="p-8": Tailwind CSS 글자로 모양을 줍니다. p-8 = 안쪽 여백 32px (위·아래·왼쪽·오른쪽 모두)
    <main className="p-8">
      {/* <h1>: 페이지에서 가장 큰 제목 태그입니다. 한 페이지에 하나만 씁니다. */}
      {/* text-display-30: globals.css 에 팀이 정한 30px 제목 크기 */}
      {/* font-bold: 글자를 굵게 */}
      {/* text-ink: globals.css 에 팀이 정한 기본 글자색 (짙은 녹색 계열) */}
      <h1 className="text-display-30 font-bold text-ink">대시보드</h1>
    </main>
  );
}
