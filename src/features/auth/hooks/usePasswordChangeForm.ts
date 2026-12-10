"use client";

import { useState, type FormEvent } from "react";
import { changePasswordAction } from "@/actions/password";
import type {
  PasswordChangeErrors,
  PasswordChangeFailReason,
  PasswordChangeField,
  PasswordChangeValues,
} from "@/features/auth/types/account";
import { validatePasswordChange } from "@/features/auth/utils/validate-password-change";

type SubmitStatus = "idle" | "saving" | "saved";

const emptyValues: PasswordChangeValues = {
  currentPassword: "",
  newPassword: "",
  newPasswordConfirmation: "",
};

/** 첫 오류 칸으로 포커스를 옮길 때의 순서 */
const fieldOrder: PasswordChangeField[] = [
  "currentPassword",
  "newPassword",
  "newPasswordConfirmation",
];

/** 입력란 이름 → 화면의 input id */
export const passwordInputIds: Record<PasswordChangeField, string> = {
  currentPassword: "password-current",
  newPassword: "password-new",
  newPasswordConfirmation: "password-new-confirm",
};

/** 저장 실패 이유 → 화면 아래 안내 문구 (지금 비밀번호 틀림은 입력 칸 아래에 따로 보여 줍니다) */
const submitErrorMessages: Record<Exclude<PasswordChangeFailReason, "wrong-current">, string> = {
  "login-required": "로그인이 끝났어요. 다시 로그인해 주세요.",
  "social-account": "SNS로 가입한 계정은 비밀번호를 바꿀 수 없어요.",
  error: "비밀번호를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.",
};

/** 비밀번호 변경 입력 상태, 화면 검사, 저장을 관리합니다. */
export function usePasswordChangeForm() {
  const [values, setValues] = useState<PasswordChangeValues>(emptyValues);
  const [errors, setErrors] = useState<PasswordChangeErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState<string>();

  const changeValue = (field: PasswordChangeField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setStatus("idle");
    setSubmitError(undefined);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "saving") {
      return;
    }

    const nextErrors = validatePasswordChange(values);
    setErrors(nextErrors);

    const firstErrorField = fieldOrder.find((field) => nextErrors[field]);
    if (firstErrorField) {
      document.getElementById(passwordInputIds[firstErrorField])?.focus();
      return;
    }

    setStatus("saving");
    const result = await changePasswordAction(values);

    if (result.ok) {
      // 바꾼 비밀번호가 화면에 남지 않도록 칸을 비웁니다.
      setValues(emptyValues);
      setStatus("saved");
      return;
    }

    setStatus("idle");
    if (result.reason === "wrong-current") {
      setErrors({ currentPassword: "지금 비밀번호가 맞지 않아요." });
      document.getElementById(passwordInputIds.currentPassword)?.focus();
      return;
    }
    setSubmitError(submitErrorMessages[result.reason]);
  };

  return { values, errors, status, submitError, changeValue, handleSubmit };
}
