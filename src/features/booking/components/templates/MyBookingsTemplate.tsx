"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import MyBookingDetailPanel from "@/features/booking/components/organisms/MyBookingDetailPanel";
import MyBookingList from "@/features/booking/components/organisms/MyBookingList";
import type { BookingStatus, MyBookingSummary } from "@/features/booking/types/booking-view";
import {
  bookingStatusTabs,
  filterBookingsByTab,
  type BookingStatusTabId,
} from "@/features/booking/utils/booking-status";

type MyBookingsTemplateProps = {
  bookings: MyBookingSummary[];
  /** 처음부터 상세 패널을 열어 둘 예약 번호 (주소의 ?booking=) */
  initialBookingUuid?: string;
  /** 이미 후기를 쓴 예약 UUID. 확인하지 못했으면 null */
  reviewedBookingUuids: string[] | null;
};

/** 마이페이지 예약 내역: 상태 탭 + 목록 + 상세 패널 */
export default function MyBookingsTemplate({
  bookings,
  initialBookingUuid,
  reviewedBookingUuids,
}: MyBookingsTemplateProps) {
  const router = useRouter();
  // 패널에서 예약을 취소하면 목록의 상태도 바로 바꿔 보여 줍니다. (새로 고침하면 서버 값으로 다시 시작)
  const [items, setItems] = useState(bookings);
  const [activeTab, setActiveTab] = useState<BookingStatusTabId>("ALL");
  // 주소에 예약 번호가 있으면 그 예약의 패널을 연 채로 시작합니다. (없는 번호면 닫힌 상태)
  const [selectedBooking, setSelectedBooking] = useState<MyBookingSummary | null>(
    () => bookings.find((booking) => booking.bookingUuid === initialBookingUuid) ?? null,
  );

  // 패널의 Esc 처리(useEffect)가 매번 다시 등록되지 않도록 같은 함수를 유지합니다.
  const closeDetail = useCallback(() => {
    setSelectedBooking(null);
    // 주소의 ?booking=을 지워서, 새로고침해도 패널이 다시 열리지 않게 합니다.
    if (initialBookingUuid) {
      router.replace("/mypage", { scroll: false });
    }
  }, [initialBookingUuid, router]);
  const changeStatus = useCallback((bookingUuid: string, status: BookingStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.bookingUuid === bookingUuid ? { ...item, status } : item)),
    );
  }, []);
  const visibleBookings = filterBookingsByTab(items, activeTab);
  const activeLabel = bookingStatusTabs.find((tab) => tab.id === activeTab)?.label;
  const emptyMessage =
    activeTab === "ALL" ? "아직 예약한 체험이 없어요." : `${activeLabel} 예약이 없어요.`;

  return (
    <section>
      <h2 className="text-xl font-bold text-ink">예약 내역</h2>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {bookingStatusTabs.map((tab) => {
          const isActive = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-ink-nav hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <MyBookingList
        bookings={visibleBookings}
        emptyMessage={emptyMessage}
        onSelect={setSelectedBooking}
      />

      {selectedBooking && (
        <MyBookingDetailPanel
          booking={selectedBooking}
          reviewWritten={
            reviewedBookingUuids ? reviewedBookingUuids.includes(selectedBooking.bookingUuid) : null
          }
          onClose={closeDetail}
          onStatusChange={changeStatus}
        />
      )}
    </section>
  );
}
