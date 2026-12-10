import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginAction } from "@/actions/auth";
import type { LoginFailureReason, LoginFormValues, LoginResult } from "@/features/auth/types/login";
import { WITHDRAWAL_PENDING_PATH } from "@/features/auth/utils/redirect-path";
import { validateEmail } from "@/features/auth/utils/validate-signup";

type LoginField = keyof LoginFormValues;
type LoginErrors = Partial<Record<LoginField, string>>;

/** 로그인 실패 이유별 안내 */
const FAILURE_MESSAGES: Record<LoginFailureReason, string> = {
  invalid: "이메일 또는 비밀번호를 확인해 주세요.",
  suspended: "이용이 제한된 계정입니다.",
  pending: "가입 심사가 진행 중인 계정입니다. 승인 후 로그인할 수 있습니다.",
  locked: "로그인 시도가 많습니다. 5분 후 다시 시도해 주세요.",
  error: "잠시 후 다시 시도해 주세요.",
};

function validateLogin(values: LoginFormValues): LoginErrors {
  const errors: LoginErrors = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = "비밀번호를 입력해 주세요.";
  }

  return errors;
}

/**
 * 로그인 화면의 상태와 동작.
 * 화면(LoginForm)은 그리기만 하고, 입력 검사·로그인 요청은 여기서 처리합니다.
 * 토큰 저장은 서버(loginAction)가 하므로 화면은 성공 여부만 받습니다.
 * @param redirectTo 로그인 뒤 이동할 주소 (로그인 화면이 검사해서 넘겨 줌. 기본은 홈)
 */
export function useLoginForm(redirectTo = "/") {
  const router = useRouter();
  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** 입력 칸 하나에 붙일 수 없는 안내 (로그인 실패 등) */
  const [submitError, setSubmitError] = useState("");

  function changeValue(field: LoginField, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setSubmitError("");
  }

  /** 로그인 요청. 입력 오류가 있으면 첫 번째 오류 칸 이름을 돌려줍니다. (화면이 그 칸으로 이동) */
  async function submit(): Promise<LoginField | null> {
    setSubmitError("");

    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (nextErrors.email) return "email";
    if (nextErrors.password) return "password";

    setIsSubmitting(true);
    let result: LoginResult;
    try {
      result = await loginAction({ email: values.email.trim(), password: values.password });
    } catch {
      // 네트워크가 끊겨 서버에 닿지 못한 경우
      result = { ok: false, reason: "error" };
    }

    if (result.ok) {
      // 원래 보던 화면(없으면 홈)으로 이동하면서 헤더 등 서버 화면을 로그인 상태로 다시 그립니다.
      // 탈퇴 대기 계정은 다른 기능을 쓸 수 없어서 탈퇴 대기 안내 화면으로 보냅니다.
      router.replace(result.withdrawalPending ? WITHDRAWAL_PENDING_PATH : redirectTo);
      router.refresh();
      return null;
    }

    setIsSubmitting(false);
    setSubmitError(FAILURE_MESSAGES[result.reason]);
    return null;
  }

  return { values, errors, isSubmitting, submitError, changeValue, submit };
}
