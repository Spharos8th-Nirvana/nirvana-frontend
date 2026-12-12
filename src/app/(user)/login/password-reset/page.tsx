import type { Metadata } from "next";
import PasswordResetForm from "@/features/auth/components/organisms/PasswordResetForm";
import PageHero from "@/shared/components/layout/PageHero";

export const metadata: Metadata = {
  title: "비밀번호 찾기",
};

/**
 * 비밀번호 찾기 화면. 로그인 전에 쓰는 화면이라 로그인 확인을 하지 않습니다.
 * 가입한 이메일로 인증한 뒤 새 비밀번호를 정합니다.
 */
export default function PasswordResetPage() {
  return (
    <main className="min-h-screen bg-background">
      <PageHero
        title="비밀번호 찾기"
        description="가입한 이메일로 인증하고 새 비밀번호를 정해 주세요."
        image="https://www.bulkwang.co.kr/news/photo/202209/37881_20706_4159.jpg"
      />

      <div className="mx-auto max-w-[440px] px-6 py-16 md:py-24">
        <PasswordResetForm />
      </div>
    </main>
  );
}
