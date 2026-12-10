"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import EmailVerificationStep from "@/features/auth/components/organisms/EmailVerificationStep";
import SignupComplete from "@/features/auth/components/organisms/SignupComplete";
import SignupTermsStep from "@/features/auth/components/organisms/SignupTermsStep";
import SocialSignupInfoForm from "@/features/auth/components/organisms/SocialSignupInfoForm";
import { useSocialSignupForm } from "@/features/auth/hooks/useSocialSignupForm";
import type { SignupSummary, SignupTerm } from "@/features/auth/types/signup";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

type SocialSignupStep = "terms" | "verify" | "info" | "done" | "expired";

const stepTitles: Record<SocialSignupStep, string> = {
  terms: "약관 동의",
  verify: "이메일 인증",
  info: "가입 정보 입력",
  done: "가입 완료",
  expired: "가입 시간 만료",
};

type SocialSignupFlowTemplateProps = {
  terms: SignupTerm[];
  /** 가입 쿠키에서 꺼낸 값. 쿠키가 없거나 만료됐으면 null */
  signup: {
    providerName: string;
    /** SNS가 알려 준 이메일. 없으면 이메일 인증부터 합니다. */
    providerEmail: string | null;
  } | null;
};

/**
 * SNS 가입 흐름 (약관 동의 → [이메일 인증] → 정보 입력 → 완료).
 * 이메일 인증은 SNS 이메일이 없거나, 이메일을 바꾸거나, 백엔드가 인증을 요구할 때만 거칩니다.
 * 가입 증빙은 서버 쿠키에만 있고 화면은 모릅니다.
 * 가입에 성공하면 Server Action이 쿠키를 지워 화면이 다시 그려지는데(signup이 null),
 * 이 컴포넌트는 같은 자리에 남아 있어서 완료 단계를 그대로 보여 줍니다.
 */
export default function SocialSignupFlowTemplate({ terms, signup }: SocialSignupFlowTemplateProps) {
  const providerName = signup?.providerName ?? "";
  const providerEmail = signup?.providerEmail ?? null;
  const [step, setStep] = useState<SocialSignupStep>("terms");
  const [agreedTermIds, setAgreedTermIds] = useState<string[]>([]);
  const [email, setEmail] = useState(providerEmail ?? "");
  const [verificationToken, setVerificationToken] = useState("");
  const [verifyNotice, setVerifyNotice] = useState("");
  const [signupSummary, setSignupSummary] = useState<SignupSummary | null>(null);

  const flowTopRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocusStepRef = useRef(false);

  useEffect(() => {
    if (!shouldFocusStepRef.current) return;
    shouldFocusStepRef.current = false;
    flowTopRef.current?.scrollIntoView({ block: "start" });
    stepHeadingRef.current?.focus({ preventScroll: true });
  }, [step]);

  function goToStep(nextStep: SocialSignupStep) {
    shouldFocusStepRef.current = true;
    setStep(nextStep);
  }

  function goToVerify(notice: string) {
    setVerificationToken("");
    setVerifyNotice(notice);
    goToStep("verify");
  }

  // 이메일 인증에 다녀와도 입력값이 남도록 여기서 한 번만 만듭니다.
  const form = useSocialSignupForm({
    email,
    verificationToken,
    onComplete: (summary) => {
      setSignupSummary(summary);
      goToStep("done");
    },
    onVerificationRequired: () =>
      goToVerify("이 이메일은 인증이 필요해요. 인증번호를 받아 주세요."),
    onExpired: () => goToStep("expired"),
  });

  function handleToggleTerm(termId: string, checked: boolean) {
    setAgreedTermIds((prev) =>
      checked
        ? [...prev.filter((id) => id !== termId), termId]
        : prev.filter((id) => id !== termId),
    );
  }

  function handleTermsNext() {
    if (email) {
      goToStep("info");
    } else {
      goToVerify(`${providerName}에서 이메일을 받지 못했어요. 사용할 이메일을 인증해 주세요.`);
    }
  }

  function handleEmailVerified(verifiedEmail: string, token: string) {
    setEmail(verifiedEmail);
    setVerificationToken(token);
    goToStep("info");
  }

  return (
    <div ref={flowTopRef} className="scroll-mt-24 space-y-12">
      <h2 ref={stepHeadingRef} tabIndex={-1} className="sr-only">
        {stepTitles[step]}
      </h2>

      {signup && step === "terms" && (
        <SignupTermsStep
          terms={terms}
          agreedTermIds={agreedTermIds}
          onToggle={handleToggleTerm}
          onToggleAll={(checked) => setAgreedTermIds(checked ? terms.map((term) => term.id) : [])}
          onNext={handleTermsNext}
        />
      )}

      {signup && step === "verify" && (
        <div className="space-y-6">
          {verifyNotice && (
            <p role="status" className="rounded-md bg-subtle px-4 py-3 text-sm text-ink">
              {verifyNotice}
            </p>
          )}
          <EmailVerificationStep initialEmail={email} onVerified={handleEmailVerified} />
        </div>
      )}

      {signup && step === "info" && (
        <SocialSignupInfoForm
          form={form}
          email={email}
          providerName={providerName}
          onChangeEmail={() => goToVerify("")}
        />
      )}

      {step === "done" && signupSummary && <SignupComplete summary={signupSummary} />}

      {/* 쿠키가 없거나 만료됐으면(완료 단계는 빼고) 처음부터 안내 */}
      {step !== "done" && (step === "expired" || !signup) && <SocialSignupExpired />}
    </div>
  );
}

/** 가입 증빙이 없거나 10분이 지났을 때. SNS 로그인부터 다시 합니다. */
function SocialSignupExpired() {
  return (
    <section aria-labelledby="social-signup-expired-title" className="text-center">
      <h3 id="social-signup-expired-title" className="text-2xl font-bold text-ink">
        가입 시간이 지났어요
      </h3>
      <p className="mt-2 text-sm text-muted">
        SNS 가입은 SNS 로그인 뒤 10분 안에 마쳐야 해요. 로그인 화면에서 다시 시도해 주세요.
      </p>
      <Link href="/login" className={`${primaryButtonClassName} mt-8 inline-flex`}>
        로그인 화면으로
      </Link>
    </section>
  );
}
