import type { Metadata } from "next";
import LoginForm from "@/features/auth/components/organisms/LoginForm";
import { getSafeRedirectPath } from "@/features/auth/utils/redirect-path";
import { getSocialLoginErrorMessage } from "@/features/auth/utils/social-login";
import PageHero from "@/shared/components/layout/PageHero";

export const metadata: Metadata = {
  title: "로그인",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * 로그인 화면. ?next=가 있으면 로그인 뒤 그 주소로 돌아갑니다. (우리 사이트 안 주소만)
 * SNS 로그인이 실패하면 ?socialError=로 돌아와 안내 문구를 보여 줍니다.
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, socialError } = await searchParams;
  const redirectTo = getSafeRedirectPath(typeof next === "string" ? next : undefined) ?? "/";
  const socialErrorMessage = getSocialLoginErrorMessage(
    typeof socialError === "string" ? socialError : undefined,
  );
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="로그인"
        description="NIRVANA에 로그인하고 고요한 사찰 체험을 예약해 보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-[440px] px-6 py-16 md:py-24">
        <LoginForm redirectTo={redirectTo} socialErrorMessage={socialErrorMessage} />
      </div>
    </main>
  );
}
