import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PasswordChangeForm from "@/features/auth/components/organisms/PasswordChangeForm";
import WithdrawalSection from "@/features/auth/components/organisms/WithdrawalSection";
import { WITHDRAWAL_PENDING_PATH } from "@/features/auth/utils/redirect-path";
import { getMarketingConsent, getMyProfile } from "@/features/member/api/profile-api";
import MarketingConsentForm from "@/features/member/components/organisms/MarketingConsentForm";
import ProfileForm from "@/features/member/components/organisms/ProfileForm";
import type { MarketingConsent, MyProfile } from "@/features/member/types/profile";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "회원정보 수정",
};

/** 회원정보 대신 보여 줄 안내 (로그인 필요, 불러오기 실패) */
function ProfileNotice({ message, showLogin }: { message: string; showLogin: boolean }) {
  return (
    <section>
      <h2 className="font-section-title text-2xl font-normal text-primary">회원정보 수정</h2>
      <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-muted">{message}</p>
        {showLogin && (
          <Link href="/login" className={`${primaryButtonClassName} mt-6`}>
            로그인
          </Link>
        )}
      </div>
    </section>
  );
}

/** SNS로 가입한 계정은 비밀번호가 없어서 비밀번호 변경 대신 안내를 보여 줍니다. */
function SocialPasswordNotice() {
  return (
    <section
      aria-labelledby="password-change-title"
      className="rounded-2xl border border-border bg-surface p-5 md:p-7"
    >
      <h3
        id="password-change-title"
        className="font-section-description text-base font-semibold text-ink"
      >
        비밀번호 변경
      </h3>
      <p className="mt-3 text-sm text-muted">
        SNS로 가입한 계정은 비밀번호가 없어요. 가입한 SNS 계정으로 로그인해 주세요.
      </p>
    </section>
  );
}

/**
 * 마이페이지 회원정보 수정 (서버에서 내 정보·알림 수신 설정을 불러옴, 로그인 필요)
 * 내 정보·알림 수신은 회원(member), 비밀번호·탈퇴는 계정(auth) 기능이라 여기서 함께 조립합니다.
 */
export default async function ProfilePage() {
  if (!(await getAccessToken())) {
    return <ProfileNotice message="회원정보는 로그인한 뒤 볼 수 있어요." showLogin />;
  }

  let profile: MyProfile;
  let consent: MarketingConsent;
  try {
    [profile, consent] = await Promise.all([getMyProfile(), getMarketingConsent()]);
  } catch (error) {
    // 서버 터미널에만 남깁니다. (개인정보·서버 주소는 남기지 않음)
    console.error(
      "[profile] 회원정보를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );

    // 탈퇴 대기 계정은 Gateway가 회원정보 API를 막습니다. → 탈퇴 대기 안내로
    if (error instanceof ApiError && error.code === "ACCOUNT_WITHDRAWAL_PENDING") {
      redirect(WITHDRAWAL_PENDING_PATH);
    }
    if (error instanceof ApiError && error.status === 401) {
      return <ProfileNotice message="로그인이 끝났어요. 다시 로그인해 주세요." showLogin />;
    }
    // 가입 직후에는 Member 프로필이 아직 만들어지지 않았을 수 있습니다.
    if (error instanceof ApiError && error.code === "PROFILE_NOT_FOUND") {
      return (
        <ProfileNotice
          message="회원정보를 준비하고 있어요. 잠시 후 다시 확인해 주세요."
          showLogin={false}
        />
      );
    }
    return (
      <ProfileNotice
        message="회원정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
        showLogin={false}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-section-title text-2xl font-normal text-primary">회원정보 수정</h2>
      <ProfileForm profile={profile} />
      {profile.signupType === "SOCIAL" ? <SocialPasswordNotice /> : <PasswordChangeForm />}
      <MarketingConsentForm consent={consent} />
      <WithdrawalSection />
    </div>
  );
}
