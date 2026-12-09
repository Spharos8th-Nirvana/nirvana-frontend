"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { requestWithdrawalAction } from "@/actions/withdrawal";
import { WITHDRAWAL_PENDING_PATH } from "@/features/auth/utils/redirect-path";

/**
 * 회원 탈퇴: 안내 → 확인 창(동의 체크) → 탈퇴 신청
 * 신청하면 계정이 탈퇴 대기가 되어 다른 기능을 쓸 수 없으므로 탈퇴 대기 안내 화면으로 이동합니다.
 */
export default function WithdrawalSection() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const openDialog = () => {
    setAcknowledged(false);
    setErrorMessage("");
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage("");
    const result = await requestWithdrawalAction();
    if (!result.ok) {
      setIsSubmitting(false);
      setErrorMessage(result.message);
      return;
    }
    closeDialog();
    router.replace(WITHDRAWAL_PENDING_PATH);
    router.refresh();
  };

  return (
    <section
      aria-labelledby="withdrawal-title"
      className="rounded-default border border-border bg-surface p-5 md:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 id="withdrawal-title" className="text-base font-bold text-ink">
            회원 탈퇴
          </h3>
          <p className="mt-1 text-sm text-muted">
            탈퇴하면 예약 내역, 후기, 패스포트를 볼 수 없어요.
          </p>
        </div>
        <button
          type="button"
          onClick={openDialog}
          className="h-11 shrink-0 rounded-full border border-border px-6 text-sm font-bold text-error transition-colors hover:border-error hover:bg-error/5"
        >
          탈퇴 신청
        </button>
      </div>

      {/* 브라우저 기본 대화상자: 포커스 가두기와 Esc 닫기를 브라우저가 처리합니다. */}
      <dialog
        ref={dialogRef}
        aria-labelledby="withdrawal-dialog-title"
        aria-describedby="withdrawal-dialog-desc"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-default bg-surface p-6 text-ink shadow-xl backdrop:bg-black/40"
      >
        <h4 id="withdrawal-dialog-title" className="text-lg font-bold">
          정말 탈퇴할까요?
        </h4>
        <ul
          id="withdrawal-dialog-desc"
          className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted"
        >
          <li>신청 후 7일 동안은 탈퇴 신청을 취소할 수 있어요.</li>
          <li>그동안에는 예약, 후기 등 다른 기능을 쓸 수 없어요.</li>
          <li>
            7일이 지나면 탈퇴가 완료되고, 예약 내역·후기·패스포트 기록을 더 이상 볼 수 없어요.
          </li>
          <li>진행 중인 예약이 있다면 먼저 확인해 주세요.</li>
        </ul>

        <label className="mt-5 flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          안내를 확인했고 탈퇴에 동의해요.
        </label>

        {errorMessage && (
          <p role="alert" className="mt-3 text-sm text-error">
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeDialog}
            className="h-11 rounded-full border border-border px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!acknowledged || isSubmitting}
            className="h-11 rounded-full bg-error px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting ? "신청 중…" : "탈퇴 신청"}
          </button>
        </div>
      </dialog>
    </section>
  );
}
