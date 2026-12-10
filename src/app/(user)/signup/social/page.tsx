import type { Metadata } from "next";
import SocialSignupFlowTemplate from "@/features/auth/components/templates/SocialSignupFlowTemplate";
import { signupTerms } from "@/features/auth/data/signup-terms";
import { socialProviderNames } from "@/features/auth/utils/social-login";
import { getSocialSignupCookie } from "@/lib/auth/social-cookies";
import PageHero from "@/shared/components/layout/PageHero";

export const metadata: Metadata = {
  title: "SNS 회원가입",
};

/**
 * SNS 가입 화면. SNS 로그인 콜백이 처음 온 사람을 이곳으로 보냅니다.
 * 가입 쿠키에서 제공자와 이메일만 꺼내 화면에 넘깁니다. (가입 증빙은 넘기지 않음)
 */
export default async function SocialSignupPage() {
  const signup = await getSocialSignupCookie();

  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="회원가입"
        description="NIRVANA 회원이 되어 고요한 사찰 체험을 예약해 보세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-[560px] px-6 py-16 md:py-24">
        <SocialSignupFlowTemplate
          terms={signupTerms}
          signup={
            signup && {
              providerName: socialProviderNames[signup.provider],
              providerEmail: signup.email,
            }
          }
        />
      </div>
    </main>
  );
}
