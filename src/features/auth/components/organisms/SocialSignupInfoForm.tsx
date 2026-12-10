import type { FormEvent } from "react";
import type {
  SocialSignupFormField,
  useSocialSignupForm,
} from "@/features/auth/hooks/useSocialSignupForm";
import type { SignupGender } from "@/features/auth/types/signup";
import Button from "@/shared/components/ui/Button";
import FormField, { inputBaseClassName } from "@/shared/components/ui/FormField";
import SelectField from "@/shared/components/ui/SelectField";
import { countryOptions } from "@/shared/data/countries";
import {
  getNameHint,
  NAME_MAX_LENGTH,
  normalizePhoneInput,
  PHONE_MAX_LENGTH,
} from "@/shared/utils/validate-user";

type SocialSignupInfoFormProps = {
  /** 흐름(템플릿)에서 만든 입력 상태 */
  form: ReturnType<typeof useSocialSignupForm>;
  email: string;
  /** 제공자 화면 이름 (예: 카카오) */
  providerName: string;
  /** "변경" 버튼. 이메일 인증 단계로 갑니다. */
  onChangeEmail: () => void;
};

const signupInputClass = `${inputBaseClassName} bg-white`;

const sideButtonClass =
  "h-12 shrink-0 rounded-md border border-border bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-primary hover:bg-subtle";

const fieldInputIds: Record<SocialSignupFormField, string> = {
  name: "social-signup-name",
  countryCode: "social-signup-country",
  phone: "social-signup-phone",
};

const marketingChannels = [
  { field: "smsMarketingAgree", label: "SMS" },
  { field: "emailMarketingAgree", label: "이메일" },
] as const;

const marketingOptions = [
  { value: true, label: "수신함" },
  { value: false, label: "수신하지 않음" },
] as const;

/**
 * SNS 가입 정보 입력. 이메일 가입의 정보 입력과 같고 비밀번호만 없습니다.
 * 이메일은 SNS가 알려 준 값을 쓰고, 바꾸려면 이메일 인증을 거칩니다.
 */
export default function SocialSignupInfoForm({
  form,
  email,
  providerName,
  onChangeEmail,
}: SocialSignupInfoFormProps) {
  const { values, errors } = form;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstErrorField = await form.submit();
    if (firstErrorField) {
      document.getElementById(fieldInputIds[firstErrorField])?.focus();
    }
  }

  return (
    <section aria-labelledby="social-signup-info-title">
      <h3 id="social-signup-info-title" className="text-2xl font-bold text-ink">
        가입 정보 입력
      </h3>
      <p className="mt-2 text-sm text-muted">
        {providerName} 계정으로 가입해요. 서비스 이용에 필요한 정보를 입력해 주세요.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <FormField
            label="이름"
            htmlFor="social-signup-name"
            required
            error={errors.name}
            hint={getNameHint(values.countryCode)}
          >
            <input
              id="social-signup-name"
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX_LENGTH}
              value={values.name}
              onChange={(event) => form.changeValue("name", event.target.value)}
              placeholder="이름"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "social-signup-name-error" : undefined}
              className={signupInputClass}
            />
          </FormField>

          <FormField label="성별" htmlFor="social-signup-gender">
            <SelectField
              id="social-signup-gender"
              value={values.gender}
              onChange={(event) =>
                form.changeValue("gender", event.target.value as SignupGender | "")
              }
            >
              <option value="">선택 안 함</option>
              <option value="MALE">남성</option>
              <option value="FEMALE">여성</option>
            </SelectField>
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <FormField label="국가" htmlFor="social-signup-country" error={errors.countryCode}>
            <SelectField
              id="social-signup-country"
              value={values.countryCode}
              onChange={(event) => form.changeValue("countryCode", event.target.value)}
              aria-invalid={Boolean(errors.countryCode)}
              aria-describedby={errors.countryCode ? "social-signup-country-error" : undefined}
            >
              {countryOptions.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.label}
                </option>
              ))}
            </SelectField>
          </FormField>

          <FormField
            label="휴대폰"
            htmlFor="social-signup-phone"
            required
            error={errors.phone}
            hint="국가번호 없이 국내 휴대폰 번호를 입력해 주세요."
          >
            <input
              id="social-signup-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={PHONE_MAX_LENGTH}
              value={values.phone}
              onChange={(event) =>
                form.changeValue("phone", normalizePhoneInput(event.target.value))
              }
              placeholder="01012345678"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "social-signup-phone-error" : undefined}
              className={signupInputClass}
            />
          </FormField>
        </div>

        <FormField label="이메일" htmlFor="social-signup-email" required>
          <div className="flex gap-2">
            <input
              id="social-signup-email"
              type="email"
              value={email}
              readOnly
              className={`${inputBaseClassName} bg-subtle text-muted`}
            />
            <button type="button" onClick={onChangeEmail} className={sideButtonClass}>
              변경
            </button>
          </div>
        </FormField>

        <div className="space-y-2">
          <p className="text-right text-xs text-muted">
            <span className="text-error">*</span> 표시는 필수 입력 항목입니다.
          </p>
          <hr className="border-border" />
        </div>

        <fieldset>
          <legend className="text-label-13 font-medium text-ink">
            템플스테이 주요 사업안내, 행사일정 등 알림 수신여부
            <span className="ml-1 text-xs font-normal text-muted/70">(선택)</span>
          </legend>

          <div className="mt-4 space-y-4">
            {marketingChannels.map((channel) => (
              <div
                key={channel.field}
                role="radiogroup"
                aria-label={`${channel.label} 수신여부`}
                className="flex flex-wrap items-center gap-x-6 gap-y-2"
              >
                <span className="w-14 text-sm font-medium text-ink">{channel.label}</span>
                {marketingOptions.map((option) => (
                  <label
                    key={option.label}
                    className="flex cursor-pointer items-center gap-2 text-sm text-ink"
                  >
                    <input
                      type="radio"
                      name={channel.field}
                      checked={values[channel.field] === option.value}
                      onChange={() => form.changeValue(channel.field, option.value)}
                      className="size-4 accent-primary"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <div>
          {form.submitError && (
            <p className="mb-2 text-sm text-error" role="alert">
              {form.submitError}
            </p>
          )}
          <Button type="submit" disabled={form.isSubmitting} className="w-full">
            {form.isSubmitting ? "가입 중…" : "가입 완료"}
          </Button>
        </div>
      </form>
    </section>
  );
}
