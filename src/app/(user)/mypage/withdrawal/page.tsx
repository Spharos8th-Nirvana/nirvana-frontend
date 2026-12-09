import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyAccount } from "@/features/auth/api/login-api";
import WithdrawalPendingPanel from "@/features/auth/components/organisms/WithdrawalPendingPanel";
import { WITHDRAWN_PENDING_STATUS } from "@/features/auth/utils/redirect-path";

export const metadata: Metadata = {
  title: "탈퇴 신청 중",
};

/**
 * 탈퇴 대기 안내. 탈퇴 대기 계정이 로그인하거나 탈퇴를 신청하면 이곳으로 옵니다.
 * 내 계정(GET /api/v1/auth/me)으로 상태를 확인하고, 탈퇴 대기가 아니면 회원정보 화면으로 보냅니다.
 */
export default async function WithdrawalPendingPage() {
  const account = await getMyAccount();
  if (!account) {
    redirect(`/login?next=${encodeURIComponent("/mypage/withdrawal")}`);
  }
  if (account.status !== WITHDRAWN_PENDING_STATUS) {
    redirect("/mypage/profile");
  }

  return <WithdrawalPendingPanel />;
}
