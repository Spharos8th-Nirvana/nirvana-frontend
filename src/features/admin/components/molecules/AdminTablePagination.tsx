/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminTablePagination.tsx
 * 화면: 관리자 목록 표 11곳의 "표 아래 줄" (총 건수 · 쪽 번호 · 한 쪽에 몇 개씩)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 새 파일 (2026-12-03, 품질 정리 #77 이어서): 표 11개에 똑같이 복사돼 있던 "표 아래 줄"을 이 부품 하나로 모았습니다.
 *   - 바뀌기 전에는 표마다 약 30줄이 같은 모양으로 들어 있어, 하나를 고치면 11곳을 모두 고쳐야 했습니다.
 *   - 화면 모양·글자·화면 읽기 프로그램용 이름은 바뀌기 전과 똑같습니다. (표마다 다르던 이름 2개는 받는 값으로)
 *
 * [이 파일은 무엇인가]
 * - 표 바로 아래에 놓는 한 줄입니다: 왼쪽 "총 N건" · 가운데 [<] [1] [>] · 오른쪽 "20개씩 ▼"
 *
 * [왜 molecules 인가]
 * - 글자·버튼·선택칸 같은 작은 요소를 "쪽 넘기기"라는 하나의 역할로 묶은 부품이라 molecules 에 둡니다.
 * - 관리자 표에서만 쓰므로 shared 가 아니라 features/admin 안에 둡니다. (AGENTS.md: 여러 기능이 같이 쓸 때만 shared)
 *
 * [화면 배치 — Figma 관리자 목록 화면들의 표 아래]
 * - 가로 한 줄, 양 끝 정렬(justify-between), 좁으면 다음 줄로 넘어감(flex-wrap), 사이 16px
 *
 * [작동 순서]
 * 1) 표(organisms/Admin*Table)가 총 건수와 이름 2개를 넘깁니다.
 * 2) 이 부품은 그리기만 합니다.
 * 3) 지금은 임시 데이터가 적어 1쪽뿐이라 [<] [>] 는 누를 수 없고(disabled), "N개씩"은 골라도 표가 바뀌지 않습니다.
 *    → 목록 API 가 쪽 나누기(page · size)를 주면, 받는 값에 지금 쪽·전체 쪽 수를 더해 이 파일 한 곳만 고치면 됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용, 쓰기만 하고 고치지 않음)
 * - 이 부품을 부르는 곳: organisms 의 AdminBookingTable, AdminFaqTable, AdminMemberTable, AdminNoticeTable,
 *   AdminNotificationTemplateTable, AdminOperatorApplicationTable, AdminPaymentTable, AdminProcessHistoryTable,
 *   AdminProgramTable, AdminReportTargetTable, AdminTempleTable (11곳)
 *
 * [값의 출처]
 * - 총 건수: 부르는 표가 받은 목록의 길이 (지금은 임시 데이터, #71 검색 뒤에는 걸러진 수)
 * - 20 · 50 · 100개씩: 바뀌기 전 11곳에 있던 값 그대로 (Figma 오른쪽 아래 빈 선택칸 자리, 팀 확인 필요)
 *
 * [Server Component]
 * - 'use client' 없음. 누르면 바뀌는 동작이 아직 없어서 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 (default export 라서 { } 없이)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값
// totalCount: "총 N건" 의 N
// pageLabel: 쪽 번호 묶음(nav)의 이름 — 화면 읽기 프로그램이 읽음 (예: "회원 목록 페이지")
// pageSizeLabel: "N개씩" 선택칸의 이름 — 칸 위 글자가 없어서 화면 읽기용으로 붙임 (예: "한 쪽에 보여 줄 회원 수")
type AdminTablePaginationProps = Readonly<{
  totalCount: number;
  pageLabel: string;
  pageSizeLabel: string;
}>;

// [<] · [>] 버튼 모양 (지금은 늘 disabled 라 흐리게)
const arrowButtonClassName =
  "size-8 rounded-md border border-border text-label-13 disabled:opacity-40";

// "N개씩" 고를 수 있는 값
const pageSizeOptions = ["20", "50", "100"] as const;

// 이름 붙여 내보내기
export function AdminTablePagination({
  totalCount,
  pageLabel,
  pageSizeLabel,
}: AdminTablePaginationProps) {
  return (
    // mt-4: 표와 사이 16px. 좁은 화면에서는 줄바꿈
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
      {/* 왼쪽: 총 건수 */}
      <p className="text-label-13 text-muted">총 {totalCount}건</p>

      {/* 가운데: 쪽 번호. 지금은 1쪽뿐이라 이전·다음은 누를 수 없음 */}
      <nav aria-label={pageLabel} className="flex items-center gap-1">
        <button type="button" disabled aria-label="이전 페이지" className={arrowButtonClassName}>
          &lt;
        </button>
        {/* aria-current="page": 화면 읽기 프로그램에 "지금 보는 쪽"이라고 알림 */}
        <button
          type="button"
          aria-current="page"
          className="size-8 rounded-md bg-primary text-label-13 font-bold text-white"
        >
          1
        </button>
        <button type="button" disabled aria-label="다음 페이지" className={arrowButtonClassName}>
          &gt;
        </button>
      </nav>

      {/* 오른쪽: 한 쪽에 몇 개씩 (아직 골라도 표가 바뀌지 않음). w-28 = 너비 112px */}
      <SelectField aria-label={pageSizeLabel} defaultValue="20" wrapperClassName="w-28">
        {pageSizeOptions.map((size) => (
          <option key={size} value={size}>
            {size}개씩
          </option>
        ))}
      </SelectField>
    </div>
  );
}
