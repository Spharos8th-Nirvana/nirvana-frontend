/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminReportSearchBar.tsx
 * 화면: 관리자 신고 관리 (/admin/reports) 맨 위 "검색줄"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 신고된 콘텐츠를 찾는 검색줄입니다: 대상 유형 ▼ / 신고 유형 ▼ / 상태 ▼ / 기간 / [검색]
 * - "모양만"입니다. 골라도 표가 바뀌지 않는 것이 정상입니다. (API 확정 후 별도 Issue)
 *
 * [화면 배치 — Figma "8. 신고 관리"]
 * - 흰 카드 안에 Figma 순서·글자 그대로. 값이 정해진 세 칸은 선택칸(▼)으로 (판단), 기간은 글자 입력칸
 *
 * [값의 출처]
 * - 선택지 글자는 types/admin-report.ts 의 이름표 목록에서 만듦 → 표 배지와 항상 같음
 * - 상태(노출·자동 숨김)는 DDL hiddenAt 으로 화면에서 계산하는 값
 *
 * [작동 순서]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [작동 순서]를 채움. 코드 줄은 그대로.
 * 1) 신고 관리 페이지가 맨 위에 이 검색줄을 놓습니다.
 * 2) 선택칸(대상 유형, 신고 유형, 상태)과 기간 입력칸을 그립니다.
 * 3) [검색]을 눌러도 표는 바뀌지 않습니다. 거르는 동작은 API 확정 후입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (팀 공용, 쓰기만), 이름표 목록 3개 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/admin/reports/page.tsx
 * - 본보기: molecules/AdminPaymentSearchBar.tsx (#44)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸·버튼
import SelectField from "@/shared/components/ui/SelectField";
import Button from "@/shared/components/ui/Button";
// 이름표 목록 3개 (대상 유형·신고 유형·상태)
import {
  adminReportReasonLabels,
  adminReportTargetStatusLabels,
  adminReportTargetTypeLabels,
} from "@/features/admin/types/admin-report";

// 이름표 목록(Record) 하나를 [전체, …] 선택지 목록으로 바꾸는 작은 함수
// Object.entries: { POST: "게시글", … } → [["POST", "게시글"], …] 처럼 짝 목록으로 바꿔 줌
const toOptions = (labels: Record<string, string>) => [
  { value: "", label: "전체" },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

// 선택칸 3개 (Figma 순서). id = 이름표와 칸을 잇는 값, label = 칸 이름, options = 선택지
const selectFields = [
  // 대상 유형: 전체 / 게시글 / 댓글 / 후기
  {
    id: "admin-report-target-type",
    label: "대상 유형",
    options: toOptions(adminReportTargetTypeLabels),
  },
  // 신고 유형: 전체 / 6가지
  { id: "admin-report-reason", label: "신고 유형", options: toOptions(adminReportReasonLabels) },
  // 상태: 전체 / 노출 / 자동 숨김
  { id: "admin-report-status", label: "상태", options: toOptions(adminReportTargetStatusLabels) },
];

// 이름 붙여 내보내기
export function AdminReportSearchBar() {
  return (
    // 흰 카드 상자: 가로로, 좁으면 다음 줄로, 아래쪽 맞춤, 사이 16px
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5">
      {/* ── 선택칸 3개 ── 같은 모양이라 목록 하나를 .map() 으로 그림, 각 176px */}
      {selectFields.map((field) => (
        <div key={field.id} className="flex w-44 flex-col gap-2">
          {/* 칸 이름표 */}
          <label htmlFor={field.id} className="text-label-13 text-muted">
            {field.label}
          </label>
          {/* 처음에는 "전체" */}
          <SelectField id={field.id} defaultValue="">
            {field.options.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
      ))}

      {/* ── 기간 입력칸 ── 남는 너비를 가장 많이, 최소 176px (Figma 빈 칸 하나) */}
      <div className="flex min-w-44 flex-1 flex-col gap-2">
        <label htmlFor="admin-report-period" className="text-label-13 text-muted">
          기간
        </label>
        <input
          id="admin-report-period"
          type="text"
          placeholder="예: 2026.11.01 ~ 2026.11.30"
          className="h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── 검색 버튼 ── 모양만 */}
      <Button className="h-12 py-0">검색</Button>
    </div>
  );
}
