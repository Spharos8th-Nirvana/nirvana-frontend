/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminProcessHistoryTable.tsx
 * 화면: 관리자 시스템 관리 (/admin/system) "주요 처리 이력 (조회 전용)" 표
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-03, 품질 정리 #77): 표 아래 줄(총 건수 · 쪽 번호 · N개씩)을 공용 부품 molecules/AdminTablePagination 으로 바꿈.
 *   화면 모양은 그대로. 아래 설명에서 SelectField 를 쓴다는 말은 이제 그 부품 안의 일입니다.
 *
 * [이 파일은 무엇인가]
 * - 받은 처리 이력을 표로 보여 주기만 합니다. 버튼이 없는 **조회 전용** 표입니다. (Figma 제목 그대로)
 * - 검색으로 걸러진 목록은 위(묶음 부품)가 골라서 넘겨줍니다.
 *
 * [화면 배치 — Figma "17. 시스템 관리 (처리 이력)"]
 * - 제목 "주요 처리 이력 (조회 전용)" / 칸: 일시 / 구분(알약) / 처리자 / 대상 / 결과
 * - 표 아래: 총 N건, 페이지 번호, 20개씩 (모양만 — 다른 관리자 표와 같음)
 *
 * [작동 순서]
 * 1) 묶음 부품이 걸러진 목록을 넘겨줍니다.
 * 2) .map() 으로 한 줄씩 그림. 구분·처리자 코드는 이름표 목록으로 한글 글자로 바꿈
 * 3) 걸러진 것이 없으면 "조건에 맞는 처리 이력이 없습니다." 한 줄
 *
 * [연결점]
 * - 가져다 쓰는 것: 이력 타입·이름표 목록 (types/admin-system-history.ts), SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: templates/AdminSystemTemplate.tsx
 * - 본보기: organisms/AdminReportTargetTable.tsx (#46 — 표 아래 페이지 줄)
 *
 * [Server / Client]
 * - 'use client' 없음. 버튼 반응이 없어서 그리기만 합니다. (Client 인 묶음 부품 안에서 쓰임)
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 ("20개씩")
// ★ 변경 (2026-12-03, 품질 정리 #77): 표 아래 줄 (SelectField 는 이 부품 안에서 씀)
import { AdminTablePagination } from "@/features/admin/components/molecules/AdminTablePagination";
// 이력 한 줄의 모양 (모양만 쓰므로 import type)
import type { AdminProcessHistory } from "@/features/admin/types/admin-system-history";
// 구분·처리자 코드 → 화면 글자
import {
  adminHistoryActorLabels,
  adminHistoryKindLabels,
} from "@/features/admin/types/admin-system-history";

// 받는 값: 보여 줄 이력 목록 (이미 걸러진 것)
type AdminProcessHistoryTableProps = Readonly<{
  histories: AdminProcessHistory[];
}>;

// 표 칸 이름 (Figma 순서 그대로)
const columnTitles = ["일시", "구분", "처리자", "대상", "결과"];

// 이름 붙여 내보내기
export function AdminProcessHistoryTable({ histories }: AdminProcessHistoryTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름 (아래 제목)
    <section
      aria-labelledby="admin-process-history-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 그대로) */}
      <h2 id="admin-process-history-title" className="mb-4 text-body-15 font-bold text-ink">
        주요 처리 이력 (조회 전용)
      </h2>

      {/* 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          {/* 머리줄: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 걸러진 것이 없으면 한 줄 안내, 있으면 한 줄씩 */}
            {histories.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 처리 이력이 없습니다.
                </td>
              </tr>
            ) : (
              histories.map((history) => (
                <tr key={history.id} className="border-b border-border">
                  {/* 일시: 숫자 폭을 맞추고(tabular-nums) 줄바꿈 없이 */}
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">{history.occurredAt}</td>
                  {/* 구분: 테두리 알약 (Figma 모양) */}
                  <td className="px-3 py-3">
                    <span className="inline-block rounded-full border border-border px-2.5 py-0.5 text-label-12 whitespace-nowrap">
                      {adminHistoryKindLabels[history.kind]}
                    </span>
                  </td>
                  {/* 처리자: 결제·환불은 DDL 에 칸이 없어 "-" */}
                  <td className="px-3 py-3 font-bold whitespace-nowrap">
                    {history.actorType === null ? "-" : adminHistoryActorLabels[history.actorType]}
                  </td>
                  {/* 대상 ID: 굵게 (Figma 모양), 임시 글자 */}
                  <td className="px-3 py-3 font-bold whitespace-nowrap">{history.targetId}</td>
                  {/* 결과: 변경 후 상태 글자 */}
                  <td className="px-3 py-3 whitespace-nowrap">{history.result}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      {/* ★ 변경 (2026-12-03, 품질 정리 #77): 총 건수 · 쪽 번호 · N개씩 — 11개 표에 복사돼 있던 줄을 공용 부품 AdminTablePagination 으로 (모양 같음) */}
      <AdminTablePagination
        totalCount={histories.length}
        pageLabel="처리 이력 페이지"
        pageSizeLabel="한 쪽에 보여 줄 이력 수"
      />
    </section>
  );
}
