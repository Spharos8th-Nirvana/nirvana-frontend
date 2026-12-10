"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  resetPasswordAction,
  sendPasswordResetCodeAction,
  verifyPasswordResetCodeAction,
} from "@/actions/password-reset";
import type {
  PasswordResetActionResult,
  PasswordResetField,
  PasswordResetStep,
} from "@/features/auth/types/password-reset";
import {
  VERIFICATION_CODE_LENGTH,
  validateEmail,
  validateVerificationCode,
} from "@/features/auth/utils/validate-signup";
import { validatePassword, validatePasswordConfirmation } from "@/shared/utils/validate-user";

/** 인증번호 유효시간 5분, 재발송 대기 1분 (Auth 정책) */
const CODE_VALID_SECONDS = 5 * 60;
const RESEND_WAIT_SECONDS = 60;

/** 입력 칸 이름 → 화면의 input id */
export const passwordResetInputIds: Record<PasswordResetField, string> = {
  email: "reset-email",
  code: "reset-code",
  newPassword: "reset-new-password",
  newPasswordConfirmation: "reset-new-password-confirm",
};

type Errors = Partial<Record<PasswordResetField, string>>;

/** 비밀번호 찾기: 단계, 입력값, 인증 남은 시간, 각 단계 요청을 관리합니다. */
export function usePasswordResetForm() {
  const [step, setStep] = useState<PasswordResetStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  /** 화면 아래 공통 안내 (특정 칸에 속하지 않는 오류) */
  const [formError, setFormError] = useState<string>();
  /** 발송 결과 안내 (화면 낭독기도 읽음) */
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** 마지막으로 인증번호를 보낸 시각. null이면 아직 보내지 않음 */
  const [sentAt, setSentAt] = useState<number | null>(null);
  /** 1초마다 바뀌는 현재 시각 (남은 시간 계산용) */
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (sentAt === null) return;
    const timerId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timerId);
  }, [sentAt]);

  const elapsedSeconds = sentAt === null ? 0 : Math.floor((now - sentAt) / 1000);
  const remainingSeconds = Math.max(0, CODE_VALID_SECONDS - elapsedSeconds);
  const resendWaitSeconds = Math.max(0, RESEND_WAIT_SECONDS - elapsedSeconds);

  function clearMessages() {
    setErrors({});
    setFormError(undefined);
  }

  function changeEmail(value: string) {
    setEmail(value);
    clearMessages();
  }

  function changeCode(value: string) {
    setCode(value.replace(/\D/g, "").slice(0, VERIFICATION_CODE_LENGTH));
    clearMessages();
  }

  function changeNewPassword(value: string) {
    setNewPassword(value);
    clearMessages();
  }

  function changeNewPasswordConfirmation(value: string) {
    setNewPasswordConfirmation(value);
    clearMessages();
  }

  /** 오류를 해당 칸(없으면 화면 아래)에 보여 주고, 그 칸으로 커서를 옮깁니다. */
  function showFailure(result: Extract<PasswordResetActionResult, { ok: false }>) {
    if (result.field) {
      setErrors({ [result.field]: result.message });
      document.getElementById(passwordResetInputIds[result.field])?.focus();
    } else {
      setFormError(result.message);
    }
  }

  /** 처음 발송과 재발송에 함께 씁니다. */
  async function requestCode() {
    const trimmedEmail = email.trim();
    const emailError = validateEmail(trimmedEmail);
    if (emailError) {
      showFailure({ ok: false, message: emailError, field: "email" });
      return;
    }

    const isResend = sentAt !== null;
    setIsSubmitting(true);
    const result = await sendPasswordResetCodeAction(trimmedEmail);
    setIsSubmitting(false);

    if (!result.ok) {
      showFailure(result);
      return;
    }

    const sentTime = Date.now();
    setEmail(trimmedEmail);
    setSentAt(sentTime);
    setNow(sentTime);
    setCode("");
    clearMessages();
    // 가입하지 않은 이메일이어도 같은 문구를 보여 줍니다. (가입 여부를 알려 주지 않기 위해)
    setNotice(
      isResend
        ? "인증번호를 다시 보냈어요. 가입된 이메일이라면 5분 안에 메일이 도착해요."
        : "가입된 이메일이라면 인증번호가 도착해요. 5분 안에 입력해 주세요.",
    );
    setStep("code");
  }

  async function confirmCode() {
    const codeError = validateVerificationCode(code);
    if (codeError) {
      showFailure({ ok: false, message: codeError, field: "code" });
      return;
    }
    if (remainingSeconds === 0) {
      showFailure({
        ok: false,
        message: "인증 시간이 지났어요. 인증번호를 다시 받아 주세요.",
        field: "code",
      });
      return;
    }

    setIsSubmitting(true);
    const result = await verifyPasswordResetCodeAction(email, code);
    setIsSubmitting(false);

    if (!result.ok) {
      showFailure(result);
      return;
    }
    clearMessages();
    setNotice("");
    setStep("password");
  }

  /** "다른 이메일로 변경": 보낸 인증번호를 버리고 이메일 입력으로 돌아갑니다. */
  function restart() {
    setStep("email");
    setSentAt(null);
    setCode("");
    setNewPassword("");
    setNewPasswordConfirmation("");
    setNotice("");
    clearMessages();
  }

  async function savePassword() {
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      showFailure({ ok: false, message: passwordError, field: "newPassword" });
      return;
    }
    const confirmationError = validatePasswordConfirmation(newPassword, newPasswordConfirmation);
    if (confirmationError) {
      showFailure({ ok: false, message: confirmationError, field: "newPasswordConfirmation" });
      return;
    }

    setIsSubmitting(true);
    const result = await resetPasswordAction({ newPassword, newPasswordConfirmation });
    setIsSubmitting(false);

    if (!result.ok) {
      if (result.restart) {
        // 재설정 증빙이 끝났으면 이메일 단계로 돌아가서 안내합니다.
        restart();
        setFormError(result.message);
        return;
      }
      showFailure(result);
      return;
    }

    // 바꾼 비밀번호가 화면에 남지 않도록 비웁니다.
    setNewPassword("");
    setNewPasswordConfirmation("");
    setStep("done");
  }

  /** 단계마다 다른 요청을 보냅니다. (Enter로도 제출) */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (step === "email") void requestCode();
    if (step === "code") void confirmCode();
    if (step === "password") void savePassword();
  }

  return {
    step,
    email,
    code,
    newPassword,
    newPasswordConfirmation,
    errors,
    formError,
    notice,
    isSubmitting,
    remainingSeconds,
    resendWaitSeconds,
    changeEmail,
    changeCode,
    changeNewPassword,
    changeNewPasswordConfirmation,
    requestCode,
    restart,
    handleSubmit,
  };
}
