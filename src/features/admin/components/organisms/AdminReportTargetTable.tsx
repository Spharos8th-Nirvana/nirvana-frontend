/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminReportTargetTable.tsx
 * 화면: 관리자 신고 관리 (/admin/reports) 왼쪽 위 "신고된 콘텐츠 · 대상별" 표
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-03, 품질 정리 #77): 표 아래 줄(총 건수 · 쪽 번호 · N개씩)을 공용 부품 molecules/AdminTablePagination 으로 바꿈.
 *   화면 모양은 그대로. 아래 설명에서 SelectField 를 쓴다는 말은 이제 그 부품 안의 일입니다.
 *
 * [이 파일은 무엇인가]
 * - 신고된 게시글·댓글·후기를 대상별로 한 줄씩 보여 주고, [상세]를 누르면 "이 대상이요!" 하고 위(묶음 부품)에 알립니다.
 *   고른 것을 직접 기억하지 않습니다. (기억은 templates/AdminReportsTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "8. 신고 관리"]
 * - 제목 "신고된 콘텐츠 · 대상별 (조회 전용)"
 * - 칸: 대상(배지) / 내용 / 누적 신고 / 기준 / 상태(배지) / 숨김 시각 / 최종 신고일 / [상세]
 * - 상태 배지: 노출 = 테두리, 자동 숨김 = 진하게. 숨김이 아니면 숨김 시각은 "-"
 * - 표 아래: 총 N건, 페이지 번호, 20개씩 (모양만)
 *
 * [작동 순서]
 * 1) 묶음 부품이 대상 목록, 숨김 기준표, 지금 고른 번호, "고르면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. "누적 신고 / 기준"은 숨김됐으면 그때의 기준(hiddenThreshold), 아니면 지금 기준
 * 3) [상세] → onSelectTarget(그 대상)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportTarget·AdminReportTargetType 타입, 이름표 목록 2개 (types/admin-report.ts), SelectField (팀 공용)
 * - 이 부품을 부르는 곳: templates/AdminReportsTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminReportDetailPanel.tsx (고른 대상 상세)
 * - 본보기: organisms/AdminPaymentTable.tsx (#44)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onSelectTarget(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 모양
import type { AdminReportTarget, AdminReportTargetType } from "@/features/admin/types/admin-report";
// 이름표 목록 2개
import {
  adminReportTargetStatusLabels,
  adminReportTargetTypeLabels,
} from "@/features/admin/types/admin-report";
// 팀 공용 선택칸 ("20개씩")
// ★ 변경 (2026-12-03, 품질 정리 #77): 표 아래 줄 (SelectField 는 이 부품 안에서 씀)
import { AdminTablePagination } from "@/features/admin/components/molecules/AdminTablePagination";

// 받는 값: 대상 목록 / 유형별 숨김 기준 / 지금 고른 번호(없으면 null) / [상세]를 누르면 부를 함수
type AdminReportTargetTableProps = Readonly<{
  targets: AdminReportTarget[];
  thresholds: Record<AdminReportTargetType, number>;
  selectedTargetId: string | null;
  onSelectTarget: (target: AdminReportTarget) => void;
}>;

// 표 칸 이름 (Figma 순서. "누적 신고 / 기준"은 한 칸). 칸이 8개라 칸 안 여백을 10px(px-2.5)로 조금 줄여 1440px 에서 카드 안에 들어가게 함
const columnTitles = [
  "대상",
  "내용",
  "누적 신고 / 기준",
  "상태",
  "숨김 시각",
  "최종 신고일",
  "관리",
];

// 배지 공통 모양 / 진한 배지 / 테두리 배지
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 모양
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

// 이름 붙여 내보내기
export function AdminReportTargetTable({
  targets,
  thresholds,
  selectedTargetId,
  onSelectTarget,
}: AdminReportTargetTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-report-target-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-report-target-table-title" className="mb-4 text-body-15 font-bold text-ink">
        신고된 콘텐츠 · 대상별 (조회 전용)
      </h2>

      {/* 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="px-2.5 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {targets.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 신고 대상이 없습니다.
                </td>
              </tr>
            )}
            {targets.map((target) => {
              // 지금 고른 대상인지 → 줄 칠하기
              const isSelected = target.id === selectedTargetId;
              // 숨김됐는지 (DDL: hiddenAt 이 있으면 숨김)
              const isHidden = target.hiddenAt !== undefined;
              // 보여 줄 기준: 숨김됐으면 그때 기준, 아니면 지금 유형별 기준
              const threshold = target.hiddenThreshold ?? thresholds[target.targetType];

              return (
                <tr
                  key={target.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  <td className="px-2.5 py-3">
                    {/* 대상 유형 배지 (테두리) */}
                    <span className={badgeNormalClassName}>
                      {adminReportTargetTypeLabels[target.targetType]}
                    </span>
                  </td>
                  {/* 내용: 길면 두 줄까지만 (line-clamp-2), 최소 너비 160px (1440px 에서 표가 카드 안에 들어가게) */}
                  <td className="min-w-40 px-2.5 py-3">
                    <span className="line-clamp-2">{target.contentPreview}</span>
                  </td>
                  {/* 누적 신고 / 기준: "3 / 3" */}
                  <td className="px-2.5 py-3 whitespace-nowrap tabular-nums">
                    {target.reportCount} / {threshold}
                  </td>
                  <td className="px-2.5 py-3">
                    {/* 상태 배지: 자동 숨김이면 진하게 */}
                    <span className={isHidden ? badgeStrongClassName : badgeNormalClassName}>
                      {adminReportTargetStatusLabels[isHidden ? "HIDDEN" : "VISIBLE"]}
                    </span>
                  </td>
                  {/* 숨김 시각: 없으면 "-". Figma 처럼 날짜와 시각을 두 줄로 (split(" "): "2026.11.29 18:42" → ["2026.11.29", "18:42"]) */}
                  <td className="px-2.5 py-3 whitespace-nowrap tabular-nums">
                    {target.hiddenAt
                      ? target.hiddenAt.split(" ").map((part) => (
                          <span key={part} className="block">
                            {part}
                          </span>
                        ))
                      : "-"}
                  </td>
                  {/* 최종 신고일: Figma 처럼 날짜만 (앞 10글자 "2026.11.29") */}
                  <td className="px-2.5 py-3 whitespace-nowrap tabular-nums">
                    {target.lastReportedAt.slice(0, 10)}
                  </td>
                  <td className="px-2.5 py-3">
                    {/* [상세]: 누르면 오른쪽 신고 내역에 이 대상 */}
                    <button
                      type="button"
                      onClick={() => onSelectTarget(target)}
                      aria-pressed={isSelected}
                      className={smallButtonClassName}
                    >
                      상세
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      {/* ★ 변경 (2026-12-03, 품질 정리 #77): 총 건수 · 쪽 번호 · N개씩 — 11개 표에 복사돼 있던 줄을 공용 부품 AdminTablePagination 으로 (모양 같음) */}
      <AdminTablePagination
        totalCount={targets.length}
        pageLabel="신고된 콘텐츠 페이지"
        pageSizeLabel="한 쪽에 보여 줄 대상 수"
      />
    </section>
  );
}
