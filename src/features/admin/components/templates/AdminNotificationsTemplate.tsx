/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNotificationsTemplate.tsx
 * 화면: 관리자 알림 관리 (/admin/notifications) 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 탭 "알림 템플릿"(Figma 13) 과 "발송 내역"(Figma 14) 을 한 주소에서 바꿉니다.
 * - [검색] 을 눌러야 표가 걸러집니다. 값은 화면 안에서만 바뀝니다.
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다.
 *
 * [정하지 않은 것]
 * - 페이지 번호·"20개씩" 은 모양만입니다. 임시 줄이 적어서 한 페이지에 다 보여 줍니다.
 * - 재발송 버튼은 Figma 메모대로 만들지 않습니다.
 */

"use client";

import { useState } from "react";
import { AdminNotificationDeliveryTable } from "@/features/admin/components/organisms/AdminNotificationDeliveryTable";
import { AdminNotificationTemplateTable } from "@/features/admin/components/organisms/AdminNotificationTemplateTable";
import {
  adminNotificationChannelLabels,
  adminNotificationStatusLabels,
  type AdminNotificationChannel,
  type AdminNotificationDelivery,
  type AdminNotificationDeliveryStatus,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";
import SelectField from "@/shared/components/ui/SelectField";

type AdminNotificationsTemplateProps = Readonly<{
  templates: AdminNotificationTemplate[];
  deliveries: AdminNotificationDelivery[];
}>;

type Tab = "templates" | "deliveries";

type TemplateQuery = Readonly<{
  typeCode: string;
  channel: "" | AdminNotificationChannel;
  active: "" | "yes" | "no";
}>;

type DeliveryQuery = Readonly<{
  status: "" | AdminNotificationDeliveryStatus;
  channel: "" | AdminNotificationChannel;
  period: string;
  receiver: string;
}>;

const emptyTemplateQuery: TemplateQuery = { typeCode: "", channel: "", active: "" };
const emptyDeliveryQuery: DeliveryQuery = { status: "", channel: "", period: "", receiver: "" };

const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

export function AdminNotificationsTemplate({
  templates,
  deliveries,
}: AdminNotificationsTemplateProps) {
  const [tab, setTab] = useState<Tab>("templates");
  const [templateList, setTemplateList] = useState(templates);
  const [templateDraft, setTemplateDraft] = useState(emptyTemplateQuery);
  const [templateQuery, setTemplateQuery] = useState(emptyTemplateQuery);
  const [deliveryDraft, setDeliveryDraft] = useState(emptyDeliveryQuery);
  const [deliveryQuery, setDeliveryQuery] = useState(emptyDeliveryQuery);

  const typeCodes = [...new Set(templateList.map((item) => item.typeCode))];

  function handleToggleActive(target: AdminNotificationTemplate) {
    setTemplateList((current) =>
      current.map((item) => (item.id === target.id ? { ...item, active: !item.active } : item)),
    );
  }

  const shownTemplates = templateList.filter((item) => {
    if (templateQuery.typeCode !== "" && item.typeCode !== templateQuery.typeCode) return false;
    if (templateQuery.channel !== "" && item.channel !== templateQuery.channel) return false;
    if (templateQuery.active === "yes" && !item.active) return false;
    if (templateQuery.active === "no" && item.active) return false;
    return true;
  });

  const shownDeliveries = deliveries.filter((item) => {
    if (deliveryQuery.status !== "" && item.status !== deliveryQuery.status) return false;
    if (deliveryQuery.channel !== "" && item.channel !== deliveryQuery.channel) return false;
    if (deliveryQuery.period !== "" && !item.createdAt.includes(deliveryQuery.period.trim()))
      return false;
    if (
      deliveryQuery.receiver !== "" &&
      !item.receiverLabel.includes(deliveryQuery.receiver.trim())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="알림 관리 구분" className="flex gap-6 border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "templates"}
          className={`pb-3 text-body-15 font-bold ${tab === "templates" ? "border-b-2 border-primary text-ink" : "text-muted"}`}
          onClick={() => setTab("templates")}
        >
          알림 템플릿
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "deliveries"}
          className={`pb-3 text-body-15 font-bold ${tab === "deliveries" ? "border-b-2 border-primary text-ink" : "text-muted"}`}
          onClick={() => setTab("deliveries")}
        >
          발송 내역
        </button>
      </div>

      {tab === "templates" ? (
        <>
          <form
            className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
            onSubmit={(event) => {
              event.preventDefault();
              setTemplateQuery(templateDraft);
            }}
          >
            <label className="flex min-w-40 flex-1 flex-col gap-2">
              <span className={labelClassName}>알림 유형</span>
              <SelectField
                aria-label="알림 유형"
                value={templateDraft.typeCode}
                onChange={(event) =>
                  setTemplateDraft({ ...templateDraft, typeCode: event.target.value })
                }
              >
                <option value="">전체</option>
                {typeCodes.map((typeCode) => (
                  <option key={typeCode} value={typeCode}>
                    {typeCode}
                  </option>
                ))}
              </SelectField>
            </label>
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 채널</span>
              <SelectField
                aria-label="발송 채널"
                value={templateDraft.channel}
                onChange={(event) =>
                  setTemplateDraft({
                    ...templateDraft,
                    channel: event.target.value as TemplateQuery["channel"],
                  })
                }
              >
                <option value="">전체</option>
                {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
                  (channel) => (
                    <option key={channel} value={channel}>
                      {adminNotificationChannelLabels[channel]}
                    </option>
                  ),
                )}
              </SelectField>
            </label>
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>사용 여부</span>
              <SelectField
                aria-label="사용 여부"
                value={templateDraft.active}
                onChange={(event) =>
                  setTemplateDraft({
                    ...templateDraft,
                    active: event.target.value as TemplateQuery["active"],
                  })
                }
              >
                <option value="">전체</option>
                <option value="yes">사용</option>
                <option value="no">미사용</option>
              </SelectField>
            </label>
            <button
              type="submit"
              className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
            >
              검색
            </button>
          </form>
          <AdminNotificationTemplateTable
            templates={shownTemplates}
            onToggleActive={handleToggleActive}
          />
        </>
      ) : (
        <>
          <form
            className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
            onSubmit={(event) => {
              event.preventDefault();
              setDeliveryQuery(deliveryDraft);
            }}
          >
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 상태</span>
              <SelectField
                aria-label="발송 상태"
                value={deliveryDraft.status}
                onChange={(event) =>
                  setDeliveryDraft({
                    ...deliveryDraft,
                    status: event.target.value as DeliveryQuery["status"],
                  })
                }
              >
                <option value="">전체</option>
                {(
                  Object.keys(adminNotificationStatusLabels) as AdminNotificationDeliveryStatus[]
                ).map((status) => (
                  <option key={status} value={status}>
                    {adminNotificationStatusLabels[status]}
                  </option>
                ))}
              </SelectField>
            </label>
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 채널</span>
              <SelectField
                aria-label="발송 내역 채널"
                value={deliveryDraft.channel}
                onChange={(event) =>
                  setDeliveryDraft({
                    ...deliveryDraft,
                    channel: event.target.value as DeliveryQuery["channel"],
                  })
                }
              >
                <option value="">전체</option>
                {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
                  (channel) => (
                    <option key={channel} value={channel}>
                      {adminNotificationChannelLabels[channel]}
                    </option>
                  ),
                )}
              </SelectField>
            </label>
            <label className="flex min-w-36 flex-1 flex-col gap-2">
              <span className={labelClassName}>기간</span>
              <input
                aria-label="기간"
                value={deliveryDraft.period}
                onChange={(event) =>
                  setDeliveryDraft({ ...deliveryDraft, period: event.target.value })
                }
                placeholder="2026.11.26"
                className={inputClassName}
              />
            </label>
            <label className="flex min-w-36 flex-1 flex-col gap-2">
              <span className={labelClassName}>수신자</span>
              <input
                aria-label="수신자"
                value={deliveryDraft.receiver}
                onChange={(event) =>
                  setDeliveryDraft({ ...deliveryDraft, receiver: event.target.value })
                }
                placeholder="rcv-0001"
                className={inputClassName}
              />
            </label>
            <button
              type="submit"
              className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
            >
              검색
            </button>
          </form>
          <AdminNotificationDeliveryTable deliveries={shownDeliveries} />
        </>
      )}
    </div>
  );
}
