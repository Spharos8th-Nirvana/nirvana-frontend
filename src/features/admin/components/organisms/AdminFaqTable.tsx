/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminFaqTable.tsx
 * 화면: 관리자 FAQ 관리 (/admin/faqs) 의 FAQ 표 (같은 부품을 "자주 묻는 질문 목록"과 "숨김 목록"에 두 번 씀)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 를 표로 보여 주고, 줄마다 [숨김] 또는 [게시] 를 누르면 "이 FAQ 숨김을 바꿔 주세요!" 하고 위(묶음 부품)에 알립니다.
 *   숨김 여부를 직접 기억하지 않습니다. (기억은 templates/AdminFaqsTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "11. QnA 관리 (자주 묻는 질문)"]
 * - 칸: 질문 / 상단 고정(고정 배지 또는 -) / 작성일 / 게시 상태(배지) / 관리([수정] + [숨김] 또는 [게시])
 * - 게시 상태 배지: 게시 = 테두리, 숨김 = 진하게 (Figma)
 * - 위쪽 목록에만 오른쪽 위 [+ FAQ 등록] (showCreate)
 * - [+ FAQ 등록]·[수정] 은 작성·수정 화면(Figma 11-1, 새 탭)이 다음 Issue 라 지금은 눌리지 않음(disabled)
 *
 * [작동 순서]
 * 1) 묶음 부품이 제목, FAQ 목록, "숨김을 바꾸면 부를 함수", [+ FAQ 등록] 보일지 여부를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 숨긴 FAQ 면 버튼 글자가 [게시], 아니면 [숨김]
 * 3) 버튼 → onToggleHidden(그 FAQ)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaq 타입·게시 상태 글자 (types/admin-faq.ts), SelectField (팀 공용)
 * - 이 부품을 부르는 곳: templates/AdminFaqsTemplate.tsx (두 번)
 * - 본보기: organisms/AdminNoticeTable.tsx (#48)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onToggleHidden(함수)을 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// FAQ 모양, 게시 상태 글자
import { adminFaqVisibilityLabels, type AdminFaq } from "@/features/admin/types/admin-faq";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: 표 제목 / 영역 id / FAQ 목록 / 숨김을 바꾸면 부를 함수 / [+ FAQ 등록] 보일지
type AdminFaqTableProps = Readonly<{
  title: string;
  sectionId: string;
  faqs: AdminFaq[];
  onToggleHidden: (faq: AdminFaq) => void;
  showCreate?: boolean;
}>;

// 표 칸 이름 (Figma 순서. 마지막은 버튼 칸이라 이름 없음)
const columnTitles = ["질문", "상단 고정", "작성일", "게시 상태", "관리"];

// 배지 공통 모양 / 진한 배지 / 테두리 배지
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 모양 (disabled 면 흐리게)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40";

// 이름 붙여 내보내기
export function AdminFaqTable({
  title,
  sectionId,
  faqs,
  onToggleHidden,
  showCreate = false,
}: AdminFaqTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름 (제목과 연결)
    <section aria-labelledby={sectionId} className="rounded-xl border border-border bg-surface p-5">
      {/* 제목 줄: 왼쪽 제목, 오른쪽 [+ FAQ 등록] (위쪽 목록만) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={sectionId} className="text-body-15 font-bold text-ink">
          {title}
        </h2>
        {showCreate && (
          // 모양만 — 작성 화면(Figma 11-1, 새 탭)은 다음 Issue
          <button
            type="button"
            disabled
            title="FAQ 등록 화면은 다음 Issue 에서 만듭니다"
            className="rounded-md bg-primary px-4 py-2 text-label-13 font-bold text-white disabled:opacity-60"
          >
            + FAQ 등록
          </button>
        )}
      </div>

      {/* 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((columnTitle) => (
                <th
                  key={columnTitle}
                  scope="col"
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {columnTitle}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {faqs.length === 0 ? (
              // 비었을 때 한 줄 안내 (모든 FAQ 를 옮기면 보일 수 있음)
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 FAQ 가 없습니다.
                </td>
              </tr>
            ) : (
              faqs.map((faq) => (
                <tr key={faq.id} className="border-b border-border">
                  {/* 질문 (넓게) */}
                  <td className="min-w-48 px-3 py-3">{faq.question}</td>
                  {/* 상단 고정: 고정이면 진한 "고정" 배지, 아니면 "-" */}
                  <td className="px-3 py-3">
                    {faq.pinned ? <span className={badgeStrongClassName}>고정</span> : "-"}
                  </td>
                  {/* 작성일 */}
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">{faq.createdAt}</td>
                  {/* 게시 상태: 숨김이면 진하게, 게시면 테두리 (DDL hidden) */}
                  <td className="px-3 py-3">
                    <span className={faq.hidden ? badgeStrongClassName : badgeNormalClassName}>
                      {faq.hidden
                        ? adminFaqVisibilityLabels.hidden
                        : adminFaqVisibilityLabels.visible}
                    </span>
                  </td>
                  {/* 관리 버튼 두 개 */}
                  <td className="px-3 py-3">
                    <div className="flex gap-2">
                      {/* [수정]: 모양만 (수정 화면은 다음 Issue) */}
                      <button
                        type="button"
                        disabled
                        title="FAQ 수정 화면은 다음 Issue 에서 만듭니다"
                        className={smallButtonClassName}
                      >
                        수정
                      </button>
                      {/* 숨긴 FAQ 면 [게시], 아니면 [숨김] — 누르면 위에 알림 */}
                      <button
                        type="button"
                        onClick={() => onToggleHidden(faq)}
                        className={smallButtonClassName}
                      >
                        {faq.hidden ? "게시" : "숨김"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {faqs.length}건</p>
        <nav aria-label={`${title} 페이지`} className="flex items-center gap-1">
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          <button
            type="button"
            aria-current="page"
            className="size-8 rounded-md bg-primary text-label-13 font-bold text-white"
          >
            1
          </button>
          <button
            type="button"
            disabled
            aria-label="다음 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &gt;
          </button>
        </nav>
        <SelectField
          aria-label={`${title} 한 쪽에 보여 줄 수`}
          defaultValue="20"
          wrapperClassName="w-28"
        >
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
