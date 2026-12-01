/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationEditorFields.tsx
 * 화면: 알림 템플릿 수정 칸 (Figma 13-1)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 유형·채널·제목·내용·치환 값 버튼·사용 체크를 그립니다.
 * - 값을 기억하지 않습니다. 바뀌면 onChange 로 위에 알립니다.
 * - 치환 값 버튼은 내용 글자 끝에 그 글자를 붙입니다. (DDL 칸이 아님)
 */

import {
  adminNotificationChannelLabels,
  adminNotificationPlaceholders,
  type AdminNotificationChannel,
  type AdminNotificationFormValues,
} from "@/features/admin/types/admin-notification";
import SelectField from "@/shared/components/ui/SelectField";

type AdminNotificationEditorFieldsProps = Readonly<{
  values: AdminNotificationFormValues;
  onChange: (patch: Partial<AdminNotificationFormValues>) => void;
}>;

const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

export function AdminNotificationEditorFields({
  values,
  onChange,
}: AdminNotificationEditorFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>알림 유형</span>
          <input
            id="admin-notification-type"
            value={values.typeCode}
            onChange={(event) => onChange({ typeCode: event.target.value })}
            className={inputClassName}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>발송 채널</span>
          <SelectField
            id="admin-notification-channel"
            aria-label="발송 채널"
            value={values.channel}
            onChange={(event) =>
              onChange({ channel: event.target.value as AdminNotificationChannel | "" })
            }
          >
            <option value="">선택</option>
            {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
              (channel) => (
                <option key={channel} value={channel}>
                  {adminNotificationChannelLabels[channel]}
                </option>
              ),
            )}
          </SelectField>
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className={labelClassName}>제목</span>
        <input
          id="admin-notification-title"
          value={values.title}
          onChange={(event) => onChange({ title: event.target.value })}
          maxLength={200}
          className={inputClassName}
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClassName}>내용</span>
        <textarea
          id="admin-notification-content"
          value={values.content}
          onChange={(event) => onChange({ content: event.target.value })}
          className="min-h-64 w-full resize-y rounded-md border border-border bg-white p-3 text-sm text-ink outline-none focus:border-primary"
        />
      </label>

      <div className="flex flex-col gap-2">
        <p className={labelClassName}>치환 값 (눌러서 삽입)</p>
        <div className="flex flex-wrap gap-2">
          {adminNotificationPlaceholders.map((token) => (
            <button
              key={token}
              type="button"
              onClick={() => onChange({ content: `${values.content}${token}` })}
              className="rounded-full border border-border px-3 py-1.5 text-label-13 text-ink hover:bg-subtle"
            >
              {token}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-label-14 text-ink">
        <input
          type="checkbox"
          checked={values.active}
          onChange={(event) => onChange({ active: event.target.checked })}
          className="size-4 accent-primary"
        />
        사용
      </label>
    </div>
  );
}
