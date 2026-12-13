"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/actions/auth";
import { cancelWithdrawalAction } from "@/actions/withdrawal";
import Button from "@/shared/components/ui/Button";

/**
 * 탈퇴 대기 안내와 탈퇴 신청 취소.
 * 탈퇴 대기 계정은 내 계정 조회·탈퇴 취소·로그아웃만 쓸 수 있습니다. (Gateway 정책)
 */
export default function WithdrawalPendingPanel() {
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCancel() {
    setIsCancelling(true);
    setErrorMessage("");
    const result = await cancelWithdrawalAction();
    if (!result.ok) {
      setIsCancelling(false);
      setErrorMessage(result.message);
      return;
    }
    // 다시 ACTIVE가 되었으니 회원정보 화면으로 돌아갑니다.
    router.replace("/mypage/profile");
    router.refresh();
  }

  return (
    <section
      aria-labelledby="withdrawal-pending-title"
      className="rounded-2xl border border-border bg-surface p-6 md:p-8"
    >
      <h2
        id="withdrawal-pending-title"
        className="font-section-title text-2xl font-normal text-primary"
      >
        탈퇴 신청 중인 계정이에요
      </h2>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
        <li>탈퇴를 신청한 날부터 7일 동안은 신청을 취소할 수 있어요.</li>
        <li>그동안에는 예약, 후기 등 다른 기능을 쓸 수 없어요.</li>
        <li>
          7일이 지나면 탈퇴가 완료돼요. 진행 중인 예약이나 결제가 있으면 완료가 늦어질 수 있어요.
        </li>
      </ul>

      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-error">
          {errorMessage}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <form action={logoutAction}>
          <Button type="submit" variant="outline" size="lg" className="w-full sm:px-9">
            로그아웃
          </Button>
        </form>
        <Button size="lg" onClick={handleCancel} disabled={isCancelling} className="sm:px-9">
          {isCancelling ? "취소하는 중…" : "탈퇴 신청 취소"}
        </Button>
      </div>
    </section>
  );
}
