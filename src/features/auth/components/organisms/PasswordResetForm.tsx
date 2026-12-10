"use client";

import Link from "next/link";
import {
  passwordResetInputIds as ids,
  usePasswordResetForm,
} from "@/features/auth/hooks/usePasswordResetForm";
import Button, { primaryButtonClassName } from "@/shared/components/ui/Button";
import FormField, { inputBaseClassName } from "@/shared/components/ui/FormField";
import { passwordRules } from "@/shared/utils/validate-user";

/** 입력 칸: 연한 바탕 위라서 흰색 (로그인·회원가입과 같음) */
const resetInputClass = `${inputBaseClassName} bg-white`;

/** 단계별 제목·설명·버튼 문구 */
const stepTexts = {
  email: {
    title: "비밀번호 찾기",
    description:
      "가입할 때 쓴 이메일을 입력해 주세요.\n인증을 마치면 새 비밀번호를 만들 수 있어요.",
    submit: "인증번호 받기",
  },
  code: {
    title: "인증번호 입력",
    description: "이메일로 받은 인증번호 6자리를 입력해 주세요.",
    submit: "다음",
  },
  password: {
    title: "새 비밀번호",
    description: "앞으로 로그인할 때 쓸 새 비밀번호를 입력해 주세요.",
    submit: "비밀번호 바꾸기",
  },
} as const;

function formatTimer(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function errorId(id: string, error?: string) {
  return error ? `${id}-error` : undefined;
}

/**
 * 비밀번호 찾기: 이메일 → 인증번호 → 새 비밀번호 → 완료.
 * 원래 비밀번호를 알려 주는 기능이 아니라, 이메일 인증 뒤 새 비밀번호로 다시 정하는 기능입니다.
 */
export default function PasswordResetForm() {
  const form = usePasswordResetForm();
  const { step, errors } = form;

  if (step === "done") {
    return (
      <section aria-labelledby="reset-title" className="text-center">
        <h2 id="reset-title" className="text-2xl font-bold text-ink">
          비밀번호를 바꿨어요
        </h2>
        <p className="mt-3 text-sm leading-6 break-keep text-muted">
          새 비밀번호로 다시 로그인해 주세요.
          <br />
          다른 기기에서도 모두 로그아웃됐어요.
        </p>
        <Link href="/login" className={`${primaryButtonClassName} mt-8 w-full`}>
          로그인하러 가기
        </Link>
      </section>
    );
  }

  const texts = stepTexts[step];

  return (
    <section aria-labelledby="reset-title">
      <h2 id="reset-title" className="text-2xl font-bold text-ink">
        {texts.title}
      </h2>
      <p className="mt-2 text-sm leading-6 break-keep whitespace-pre-line text-muted">
        {texts.description}
      </p>

      {/* 발송 안내를 화면 낭독기가 읽도록 */}
      <p className="sr-only" role="status">
        {form.notice}
      </p>

      <form onSubmit={form.handleSubmit} noValidate className="mt-8 space-y-6">
        {step !== "password" && (
          <FormField label="이메일" htmlFor={ids.email} required error={errors.email}>
            <input
              id={ids.email}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => form.changeEmail(event.target.value)}
              readOnly={step === "code"}
              placeholder="가입한 이메일을 입력해 주세요"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errorId(ids.email, errors.email)}
              className={`${resetInputClass} read-only:bg-subtle read-only:text-muted`}
            />
          </FormField>
        )}

        {step === "code" && (
          <FormField
            label="인증번호"
            htmlFor={ids.code}
            required
            error={errors.code}
            hint={form.notice}
          >
            <div className="relative">
              <input
                id={ids.code}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={form.code}
                onChange={(event) => form.changeCode(event.target.value)}
                placeholder="숫자 6자리"
                aria-invalid={Boolean(errors.code)}
                aria-describedby={errorId(ids.code, errors.code)}
                className={`${resetInputClass} pr-16`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-error">
                <span aria-hidden="true">{formatTimer(form.remainingSeconds)}</span>
                <span className="sr-only">
                  남은 시간 {Math.floor(form.remainingSeconds / 60)}분 {form.remainingSeconds % 60}
                  초
                </span>
              </span>
            </div>
          </FormField>
        )}

        {step === "password" && (
          <>
            <FormField
              label="새 비밀번호"
              htmlFor={ids.newPassword}
              required
              error={errors.newPassword}
            >
              <input
                id={ids.newPassword}
                type="password"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={(event) => form.changeNewPassword(event.target.value)}
                aria-invalid={Boolean(errors.newPassword)}
                aria-describedby={
                  ["reset-password-rules", errorId(ids.newPassword, errors.newPassword)]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={resetInputClass}
              />
              {/* 회원가입과 같은 규칙 목록. 만족하면 ✓ 가 초록색으로 바뀝니다. */}
              <ul id="reset-password-rules" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {passwordRules.map((rule) => {
                  const passed = rule.test(form.newPassword);
                  return (
                    <li key={rule.id} className={passed ? "text-primary" : "text-muted/70"}>
                      <span aria-hidden="true">✓ </span>
                      {rule.label}
                      <span className="sr-only">{passed ? " 충족" : " 미충족"}</span>
                    </li>
                  );
                })}
              </ul>
            </FormField>

            <FormField
              label="새 비밀번호 확인"
              htmlFor={ids.newPasswordConfirmation}
              required
              error={errors.newPasswordConfirmation}
            >
              <input
                id={ids.newPasswordConfirmation}
                type="password"
                autoComplete="new-password"
                value={form.newPasswordConfirmation}
                onChange={(event) => form.changeNewPasswordConfirmation(event.target.value)}
                aria-invalid={Boolean(errors.newPasswordConfirmation)}
                aria-describedby={errorId(
                  ids.newPasswordConfirmation,
                  errors.newPasswordConfirmation,
                )}
                className={resetInputClass}
              />
            </FormField>
          </>
        )}

        <div>
          {form.formError && (
            <p className="mb-2 text-sm text-error" role="alert">
              {form.formError}
            </p>
          )}
          <Button type="submit" disabled={form.isSubmitting} className="w-full">
            {form.isSubmitting ? "처리 중…" : texts.submit}
          </Button>
        </div>
      </form>

      {/* 재발송·이메일 변경 도움말 (회원가입과 같은 방식) */}
      {step === "code" && (
        <details className="group mt-8 rounded-lg border border-border bg-white px-5 py-4">
          <summary className="cursor-pointer list-none text-sm font-medium text-ink hover:text-primary">
            인증 메일을 받지 못하셨나요? <span className="group-open:hidden">▾</span>
            <span className="hidden group-open:inline">▴</span>
          </summary>
          <ul className="mt-4 space-y-2 text-xs leading-5 text-muted">
            <li>• 가입할 때 쓴 이메일 주소가 맞는지 확인해 주세요.</li>
            <li>• SNS(카카오·네이버·구글)로 가입한 계정은 비밀번호가 없어서 메일이 가지 않아요.</li>
            <li>• 메일이 늦게 올 수 있어요. 스팸함, 프로모션함도 확인해 주세요.</li>
          </ul>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => void form.requestCode()}
              disabled={form.isSubmitting || form.resendWaitSeconds > 0}
              className="h-11 flex-1 rounded-md border border-border bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-primary hover:bg-subtle disabled:cursor-not-allowed disabled:text-muted disabled:hover:border-border disabled:hover:bg-white"
            >
              인증번호 다시 받기
            </button>
            <button
              type="button"
              onClick={form.restart}
              className="h-11 flex-1 rounded-md border border-border bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-primary hover:bg-subtle"
            >
              다른 이메일로 변경
            </button>
          </div>
          {form.resendWaitSeconds > 0 && (
            <p className="mt-2 text-xs text-muted/70">
              {form.resendWaitSeconds}초 후 다시 받을 수 있어요.
            </p>
          )}
        </details>
      )}

      <p className="mt-8 text-center text-sm">
        <Link href="/login" className="font-medium text-muted hover:text-primary">
          로그인으로 돌아가기
        </Link>
      </p>
    </section>
  );
}
