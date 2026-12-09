import { z } from "zod";
import {
  validateEmail,
  validateSignupForm,
  validateVerificationCode,
} from "@/features/auth/utils/validate-signup";
import { countryOptions } from "@/shared/data/countries";
import { validateName, validatePhone } from "@/shared/utils/validate-user";

// 화면과 Server Action이 같은 이메일 형식과 최대 255자 규칙을 사용합니다.
export const signupEmailSchema = z
  .string({ error: "이메일을 입력해 주세요." })
  .trim()
  .superRefine((email, ctx) => {
    const reason = validateEmail(email);
    if (reason) {
      ctx.addIssue({ code: "custom", message: reason });
    }
  });

export const verifySignupEmailSchema = z.object({
  email: signupEmailSchema,

  // 앞자리가 0인 인증번호도 그대로 보존하도록 문자열로 검사합니다.
  code: z
    .string({ error: "인증번호를 입력해 주세요." })
    .trim()
    .superRefine((code, ctx) => {
      const reason = validateVerificationCode(code);
      if (reason) {
        ctx.addIssue({ code: "custom", message: reason });
      }
    }),
});

export const signupRequestSchema = z
  .object({
    email: signupEmailSchema,

    // 이메일 인증 때 Auth가 발급한 가입용 토큰입니다.
    // 여기서는 UUID 형식을 확인하고, 만료 여부와 이메일 일치 여부는 Auth가 확인합니다.
    verificationToken: z.uuid({ error: "이메일 인증을 다시 진행해 주세요." }),

    // 비밀번호는 입력한 값 그대로 검사하고 전송합니다.
    password: z.string({ error: "비밀번호를 입력해 주세요." }),
    passwordConfirmation: z.string({ error: "비밀번호 확인을 입력해 주세요." }),
    name: z.string({ error: "이름을 입력해 주세요." }).trim(),
    phone: z.string({ error: "휴대폰 번호를 입력해 주세요." }),

    requiredTermsAgreed: z.literal(true, { error: "필수 약관에 동의해 주세요." }),

    // 선택하지 않은 항목은 요청에서 생략할 수 있습니다.
    gender: z.enum(["MALE", "FEMALE"], { error: "성별을 확인해 주세요." }).optional(),
    countryCode: z
      .string({ error: "국가 코드를 확인해 주세요." })
      .toUpperCase()
      .refine((code) => countryOptions.some((country) => country.code === code), {
        message: "지원하는 국가를 선택해 주세요.",
      })
      .optional(),
    emailMarketingAgree: z.boolean({ error: "이메일 수신 동의 값을 확인해 주세요." }).optional(),
    smsMarketingAgree: z.boolean({ error: "SMS 수신 동의 값을 확인해 주세요." }).optional(),
  })
  .superRefine((values, ctx) => {
    // 가입 요청에서 생략된 선택값을 기존 화면 검사 함수가 받는 형태로 맞춥니다.
    const errors = validateSignupForm({
      ...values,
      gender: values.gender ?? "",
      countryCode: values.countryCode ?? "",
      emailMarketingAgree: values.emailMarketingAgree ?? null,
      smsMarketingAgree: values.smsMarketingAgree ?? null,
    });

    for (const [field, reason] of Object.entries(errors)) {
      if (reason) {
        // 어떤 입력칸에서 생긴 오류인지 Zod 결과에 남깁니다.
        ctx.addIssue({ code: "custom", path: [field], message: reason });
      }
    }
  });

/**
 * SNS 가입 요청 검사. 비밀번호가 없고, 이메일 인증 토큰은 필요할 때만 보냅니다.
 * 가입 증빙(socialSignupToken)은 화면에서 받지 않고 Server Action이 쿠키에서 꺼내 붙입니다.
 */
export const socialSignupRequestSchema = z
  .object({
    email: signupEmailSchema,
    verificationToken: z.uuid({ error: "이메일 인증을 다시 진행해 주세요." }).optional(),
    name: z.string({ error: "이름을 입력해 주세요." }).trim(),
    phone: z.string({ error: "휴대폰 번호를 입력해 주세요." }),
    requiredTermsAgreed: z.literal(true, { error: "필수 약관에 동의해 주세요." }),
    gender: z.enum(["MALE", "FEMALE"], { error: "성별을 확인해 주세요." }).optional(),
    countryCode: z
      .string({ error: "국가 코드를 확인해 주세요." })
      .toUpperCase()
      .refine((code) => countryOptions.some((country) => country.code === code), {
        message: "지원하는 국가를 선택해 주세요.",
      })
      .optional(),
    emailMarketingAgree: z.boolean({ error: "이메일 수신 동의 값을 확인해 주세요." }).optional(),
    smsMarketingAgree: z.boolean({ error: "SMS 수신 동의 값을 확인해 주세요." }).optional(),
  })
  .superRefine((values, ctx) => {
    const nameError = validateName(values.name, values.countryCode ?? "");
    if (nameError) {
      ctx.addIssue({ code: "custom", path: ["name"], message: nameError });
    }
    const phoneError = validatePhone(values.phone);
    if (phoneError) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: phoneError });
    }
  });
