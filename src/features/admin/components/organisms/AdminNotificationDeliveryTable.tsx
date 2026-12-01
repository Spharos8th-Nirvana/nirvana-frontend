/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationDeliveryTable.tsx
 * 화면: 알림 관리의 "알림 발송 내역" 표 (Figma 14)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 발송 한 줄을 표로 보여 주기만 합니다. 재발송 버튼은 없습니다.
 *   (Figma 메모: 재발송 기능은 이번 범위에서 제외)
 * - 실패·건너뜀 이 아니면 실패 원인은 "-" 입니다. 성공 시각이 없으면 "-" 입니다.
 */

import {
  adminNotificationChannelLabels,
  adminNotificationStatusLabels,
  type AdminNotificationDelivery,
} from "@/features/admin/types/admin-notification";

type AdminNotificationDeliveryTableProps = Readonly<{
  deliveries: AdminNotificationDelivery[];
}>;

const columnTitles = ["생성 일시", "수신자", "채널", "발송 상태", "실패 원인", "최종 성공 시각"];

const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

export function AdminNotificationDeliveryTable({
  deliveries,
}: AdminNotificationDeliveryTableProps) {
  return (
    <section
      aria-labelledby="admin-notification-delivery-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="admin-notification-delivery-title" className="mb-4 text-body-15 font-bold text-ink">
        알림 발송 내역 (조회 전용)
      </h2>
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
            {deliveries.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 발송 내역이 없습니다.
                </td>
              </tr>
            ) : (
              deliveries.map((delivery) => {
                const failed = delivery.status === "FAILED" || delivery.status === "SKIPPED";
                return (
                  <tr key={delivery.id} className="border-b border-border">
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.createdAt}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.receiverLabel}</td>
                    <td className="px-3 py-3">
                      <span className={badgeNormalClassName}>
                        {adminNotificationChannelLabels[delivery.channel]}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={failed ? badgeStrongClassName : badgeNormalClassName}>
                        {adminNotificationStatusLabels[delivery.status]}
                      </span>
                    </td>
                    <td className="px-3 py-3">{delivery.failureReason ?? "-"}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.sentAt ?? "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-label-13 text-muted">총 {deliveries.length}건</p>
    </section>
  );
}
