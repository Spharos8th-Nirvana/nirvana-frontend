/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationTemplateTable.tsx
 * 화면: 알림 관리의 "알림 템플릿 목록" 표 (Figma 13)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 템플릿을 표로 보여 줍니다. 사용 여부를 직접 기억하지 않습니다.
 * - [사용 중지]/[사용] 은 위(묶음 부품)에 "이 줄의 active 를 뒤집어 주세요" 하고 알립니다.
 * - [+ 템플릿 추가]·[수정] 은 새 탭 링크입니다. (Figma 13-1 그림 이름에 "새 탭")
 */

import Link from "next/link";
import {
  adminNotificationChannelLabels,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";
import SelectField from "@/shared/components/ui/SelectField";

type AdminNotificationTemplateTableProps = Readonly<{
  templates: AdminNotificationTemplate[];
  onToggleActive: (template: AdminNotificationTemplate) => void;
}>;

const columnTitles = ["알림 유형", "채널", "제목", "사용 여부", "관리"];

const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

export function AdminNotificationTemplateTable({
  templates,
  onToggleActive,
}: AdminNotificationTemplateTableProps) {
  return (
    <section
      aria-labelledby="admin-notification-template-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="admin-notification-template-title" className="text-body-15 font-bold text-ink">
          알림 템플릿 목록
        </h2>
        <div className="rounded-md bg-primary text-white hover:bg-primary-hover">
          <Link
            href="/admin/notifications/new"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-4 py-2 text-label-13 font-bold"
          >
            + 템플릿 추가
          </Link>
        </div>
      </div>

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
            {templates.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 템플릿이 없습니다.
                </td>
              </tr>
            ) : (
              templates.map((template) => (
                <tr key={template.id} className="border-b border-border">
                  <td className="px-3 py-3 whitespace-nowrap">{template.typeCode}</td>
                  <td className="px-3 py-3">
                    <span className={badgeNormalClassName}>
                      {adminNotificationChannelLabels[template.channel]}
                    </span>
                  </td>
                  <td className="px-3 py-3">{template.title}</td>
                  <td className="px-3 py-3">
                    <span className={template.active ? badgeNormalClassName : badgeStrongClassName}>
                      {template.active ? "사용" : "미사용"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/notifications/${template.id}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={smallButtonClassName}
                      >
                        수정
                      </Link>
                      <button
                        type="button"
                        onClick={() => onToggleActive(template)}
                        className={smallButtonClassName}
                      >
                        {template.active ? "사용 중지" : "사용"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {templates.length}건</p>
        <nav aria-label="알림 템플릿 페이지" className="flex items-center gap-1">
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
          aria-label="한 쪽에 보여 줄 템플릿 수"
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
