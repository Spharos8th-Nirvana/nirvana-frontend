"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import BookingStatusBadge from "@/features/booking/components/molecules/BookingStatusBadge";
import CancelBookingForm from "@/features/booking/components/molecules/CancelBookingForm";
import ResumePaymentButton from "@/features/booking/components/molecules/ResumePaymentButton";
import { getMyBookingDetailAction } from "@/actions/my-booking";
import type {
  BookingStatus,
  MyBookingDetailResult,
  MyBookingSummary,
} from "@/features/booking/types/booking-view";
import {
  formatBookingDate,
  formatHeadcount,
  formatPhone,
} from "@/features/booking/utils/booking-status";
import { buttonClassName, primaryButtonClassName } from "@/shared/components/ui/Button";
import { formatWon } from "@/shared/utils/format";

/** 상태별 다음 행동 버튼 (결제 대기 → 결제하기, 예약 확정 → 예약 취소, 체험 완료 → 후기 작성) */
const statusActionLabels: Partial<Record<BookingStatus, string>> = {
  PENDING_PAYMENT: "결제하기",
  CONFIRMED: "예약 취소",
  COMPLETED: "후기 작성",
};

type MyBookingDetailPanelProps = {
  /** 목록에서 고른 예약. 제목·상태는 바로 보여 주고, 나머지는 상세를 불러와서 보여 줍니다. */
  booking: MyBookingSummary;
  /** 체험 완료 예약에 이미 후기를 썼는지. 확인하지 못했으면 null (후기 작성 버튼을 그대로 보여 줌) */
  reviewWritten: boolean | null;
  onClose: () => void;
  /** 패널에서 예약 상태를 바꿨을 때(예약 취소) 목록에도 알려 줍니다. */
  onStatusChange: (bookingUuid: string, status: BookingStatus) => void;
};

/**
 * 예약 상세 패널 (읽기 전용).
 * 오른쪽에서 밀려 나오고, 닫기·패널 밖·Esc를 누르면 다시 밀려 들어간 뒤 사라집니다.
 * 열릴 때 예약 상세(예약번호·금액·예약자·참가자)를 서버에서 불러옵니다.
 */
export default function MyBookingDetailPanel({
  booking,
  reviewWritten,
  onClose,
  onStatusChange,
}: MyBookingDetailPanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  // null이면 불러오는 중입니다.
  const [result, setResult] = useState<MyBookingDetailResult | null>(null);
  // 이 패널에서 취소를 마치면 환불 안내를 보여 줍니다.
  const [cancelResult, setCancelResult] = useState<{
    refundRate: number;
    refundAmount: number;
  } | null>(null);

  useEffect(() => {
    // 응답이 오기 전에 패널이 닫히면 결과를 버립니다.
    let ignore = false;

    getMyBookingDetailAction(booking.bookingUuid)
      .then((nextResult) => {
        if (!ignore) setResult(nextResult);
      })
      .catch(() => {
        if (!ignore) {
          setResult({
            ok: false,
            message: "예약 상세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [booking.bookingUuid]);

  const requestClose = useCallback(() => {
    // 움직임 줄이기 설정을 켠 사용자는 애니메이션이 없으므로 바로 닫습니다.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }

    setIsClosing(true);
  }, [onClose]);

  useEffect(() => {
    // 패널이 열리면 닫기 버튼으로 포커스를 옮겨 키보드 사용자가 바로 닫을 수 있게 합니다.
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [requestClose]);

  const status: BookingStatus = cancelResult ? "CANCELED" : booking.status;
  const actionLabel = statusActionLabels[status];

  const detail = result?.ok ? result.booking : null;
  const detailRows = detail
    ? [
        { label: "예약 번호", value: detail.bookingNumber },
        { label: "체험 날짜", value: formatBookingDate(detail.startDate) },
        { label: "인원", value: formatHeadcount(detail) },
        { label: "결제 금액", value: formatWon(detail.totalPrice) },
        { label: "예약자", value: `${detail.contact.name} · ${formatPhone(detail.contact.phone)}` },
        { label: "요청 사항", value: detail.contact.requestNote || "없음" },
      ]
    : [];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* 패널 밖(어두운 배경)을 누르면 닫힙니다. 열릴 때 서서히 어두워집니다. */}
      <button
        type="button"
        aria-label="예약 상세 닫기"
        tabIndex={-1}
        onClick={requestClose}
        className={`absolute inset-0 cursor-default bg-black/40 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-detail-title"
        // starting: 처음 나타날 때의 모습(오른쪽 밖) → 기본 모습(제자리)으로 미끄러져 들어옵니다.
        onTransitionEnd={(event) => {
          if (isClosing && event.target === event.currentTarget) {
            onClose();
          }
        }}
        className={`relative flex h-full w-full max-w-[420px] flex-col bg-surface shadow-xl transition-transform duration-300 ease-out starting:translate-x-full motion-reduce:transition-none ${
          isClosing ? "translate-x-full" : "translate-x-0"
        }`}
      >
        {/* 제목부터 참가자까지 이 칸 안에서 함께 스크롤합니다. min-h-0: 내용이 길거나 글자를 키워도 아래 버튼이 화면 밖으로 밀려나지 않습니다. */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
            <div>
              <p className="text-xs text-muted">{booking.templeName}</p>
              <h2 id="booking-detail-title" className="mt-1 text-lg font-bold text-ink">
                {booking.programTitle}
              </h2>
              <div className="mt-3">
                <BookingStatusBadge status={status} />
              </div>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={requestClose}
              className={buttonClassName({
                variant: "ghost",
                size: "sm",
                className: "shrink-0 whitespace-nowrap",
              })}
            >
              닫기
            </button>
          </header>

          {!result && (
            <p role="status" className="px-6 py-10 text-center text-sm text-muted">
              예약 상세를 불러오는 중이에요…
            </p>
          )}

          {result && !result.ok && (
            <p role="alert" className="px-6 py-10 text-center text-sm text-error">
              {result.message}
            </p>
          )}

          {detail && (
            <>
              <dl className="divide-y divide-border px-6">
                {detailRows.map((row) => (
                  <div key={row.label} className="grid grid-cols-[88px_1fr] gap-4 py-3 text-sm">
                    <dt className="text-muted">{row.label}</dt>
                    <dd className="break-words text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="px-6 py-6">
                <h3 className="text-sm font-semibold text-ink">
                  참가자 {detail.participants.length}명
                </h3>
                <ul className="mt-3 space-y-2">
                  {detail.participants.map((participant, index) => (
                    <li
                      key={`${participant.name}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-default bg-subtle px-4 py-3 text-sm"
                    >
                      <span className="min-w-0 break-words text-ink">
                        {participant.name}
                        {participant.representative && (
                          <span className="ml-2 text-xs font-semibold text-primary">대표</span>
                        )}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-muted">
                        {participant.type === "ADULT" ? "성인" : "청소년"} · {participant.age}세 ·{" "}
                        {formatWon(participant.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        {/* 취소를 마친 뒤의 안내 */}
        {cancelResult && (
          <footer role="status" className="border-t border-border px-6 py-4 text-center">
            <p className="font-bold text-ink">예약을 취소했어요.</p>
            <p className="mt-1 text-sm text-muted">
              {cancelResult.refundAmount > 0
                ? `환불 예정 금액 ${formatWon(cancelResult.refundAmount)} (${cancelResult.refundRate}%)`
                : "환불되는 금액은 없어요."}
            </p>
            {cancelResult.refundAmount > 0 && (
              <p className="mt-1 text-xs text-muted">
                결제한 카드로 돌려드려요. 카드사에 따라 며칠 걸릴 수 있어요.
              </p>
            )}
          </footer>
        )}

        {/* 상태에 맞는 다음 행동 버튼. 패널 아래쪽에 고정됩니다. */}
        {actionLabel && (
          <footer className="border-t border-border px-6 py-4">
            {status === "COMPLETED" && reviewWritten ? (
              // 이미 후기를 쓴 예약 (삭제한 후기도 다시 쓸 수 없음): 누를 수 없게 하고 후기 관리로 안내합니다.
              <>
                <button type="button" disabled className={`${primaryButtonClassName} w-full`}>
                  후기 작성 완료
                </button>
                <p className="mt-2 text-center text-xs text-muted">
                  이 예약의 후기는 이미 썼어요.{" "}
                  <Link
                    href="/mypage/reviews"
                    className="text-primary underline underline-offset-2"
                  >
                    후기 관리
                  </Link>
                  에서 볼 수 있어요.
                </p>
              </>
            ) : status === "COMPLETED" ? (
              // 후기 작성 화면으로 이동합니다. from=bookings: 뒤로 가기를 누르면 이 패널이 열린 예약 내역으로 돌아옵니다.
              <Link
                href={`/mypage/reviews/new?booking=${booking.bookingUuid}&from=bookings`}
                className={`${primaryButtonClassName} w-full`}
              >
                {actionLabel}
              </Link>
            ) : status === "PENDING_PAYMENT" ? (
              <ResumePaymentButton
                bookingUuid={booking.bookingUuid}
                contact={detail?.contact ?? null}
              />
            ) : (
              <CancelBookingForm
                bookingUuid={booking.bookingUuid}
                totalPrice={detail?.totalPrice ?? 0}
                refundGuide={detail?.refundGuide ?? null}
                onCanceled={(nextResult) => {
                  setCancelResult(nextResult);
                  onStatusChange(booking.bookingUuid, "CANCELED");
                }}
              />
            )}
          </footer>
        )}
      </section>
    </div>
  );
}
