import { useState } from "react";
import { submitSocialSignupAction } from "@/actions/signup";
import type { SignupSummary } from "@/features/auth/types/signup";
import type { SocialSignupFormValues } from "@/features/auth/types/social";
import { validateName, validatePhone } from "@/shared/utils/validate-user";

const COMMON_ERROR_MESSAGE = "잠시 후 다시 시도해 주세요.";

/** 오류를 보여 줄 수 있는 입력 칸 (화면 위에서 아래 순서) */
export type SocialSignupFormField = "name" | "countryCode" | "phone";
const formFieldOrder: SocialSignupFormField[] = ["name", "countryCode", "phone"];

type SocialSignupFormErrors = Partial<Record<SocialSignupFormField, string>>;

function isFormField(field: string): field is SocialSignupFormField {
  return (formFieldOrder as string[]).includes(field);
}

function validate(values: SocialSignupFormValues): SocialSignupFormErrors {
  const errors: SocialSignupFormErrors = {};
  const nameError = validateName(values.name, values.countryCode);
  if (nameError) errors.name = nameError;
  const phoneError = validatePhone(values.phone);
  if (phoneError) errors.phone = phoneError;
  return errors;
}

const initialValues: SocialSignupFormValues = {
  name: "",
  phone: "",
  gender: "",
  countryCode: "KR",
  emailMarketingAgree: null,
  smsMarketingAgree: null,
};

type UseSocialSignupFormOptions = {
  email: string;
  /** 이메일 인증을 거쳤을 때만 있습니다. */
  verificationToken: string;
  onComplete: (summary: SignupSummary) => void;
  /** 이 이메일은 인증이 필요함 → 이메일 인증 단계로 */
  onVerificationRequired: () => void;
  /** 가입 시간(10분)이 지남 → 처음부터 */
  onExpired: () => void;
};

/**
 * SNS 가입 정보 입력의 상태와 동작.
 * 이메일 인증 단계에 다녀와도 입력값이 남도록 흐름(템플릿)에서 한 번만 만듭니다.
 */
export function useSocialSignupForm({
  email,
  verificationToken,
  onComplete,
  onVerificationRequired,
  onExpired,
}: UseSocialSignupFormOptions) {
  const [values, setValues] = useState<SocialSignupFormValues>(initialValues);
  const [errors, setErrors] = useState<SocialSignupFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function changeValue<K extends keyof SocialSignupFormValues>(
    field: K,
    value: SocialSignupFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (isFormField(field)) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  /** 가입 요청. 오류가 있으면 첫 번째 오류 칸 이름을 돌려줍니다. */
  async function submit(): Promise<SocialSignupFormField | null> {
    setSubmitError("");

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstError = formFieldOrder.find((field) => nextErrors[field]);
    if (firstError) {
      return firstError;
    }

    setIsSubmitting(true);
    const result = await submitSocialSignupAction({
      email,
      ...(verificationToken && { verificationToken }),
      name: values.name.trim(),
      phone: values.phone,
      requiredTermsAgreed: true,
      ...(values.gender && { gender: values.gender }),
      ...(values.countryCode && { countryCode: values.countryCode }),
      ...(values.emailMarketingAgree !== null && {
        emailMarketingAgree: values.emailMarketingAgree,
      }),
      ...(values.smsMarketingAgree !== null && { smsMarketingAgree: values.smsMarketingAgree }),
    });
    setIsSubmitting(false);

    if (result.ok) {
      onComplete({ email, name: values.name.trim(), phone: values.phone });
      return null;
    }

    const { error } = result;
    switch (error.code) {
      case "INVALID_SOCIAL_SIGNUP_TOKEN":
        onExpired();
        return null;
      case "INVALID_EMAIL_VERIFICATION_TOKEN":
        onVerificationRequired();
        return null;
      // 같은 이메일의 계정이 있어도 자동으로 연결하지 않습니다. (Auth 정책)
      case "EMAIL_ALREADY_USED":
        setSubmitError(
          "이 이메일로 가입한 계정이 이미 있어요. 로그인 화면에서 기존 계정으로 로그인해 주세요.",
        );
        return null;
      case "VALIDATION_FAILED": {
        const fieldErrors: SocialSignupFormErrors = {};
        const otherMessages: string[] = [];
        for (const detail of error.details ?? []) {
          if (isFormField(detail.field)) {
            fieldErrors[detail.field] = detail.reason;
          } else {
            otherMessages.push(detail.reason);
          }
        }
        setErrors(fieldErrors);
        if (otherMessages.length > 0 || Object.keys(fieldErrors).length === 0) {
          setSubmitError(otherMessages.join(" ") || error.message || COMMON_ERROR_MESSAGE);
        }
        return formFieldOrder.find((field) => fieldErrors[field]) ?? null;
      }
      default:
        setSubmitError(COMMON_ERROR_MESSAGE);
        return null;
    }
  }

  return { values, errors, isSubmitting, submitError, changeValue, submit };
}
