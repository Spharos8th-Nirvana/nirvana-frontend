"use server";

import { z } from "zod";
import { saveSiteLanguage } from "@/lib/site-language/site-language-cookie";
import { SITE_LANGUAGES } from "@/shared/utils/site-language";

const siteLanguageSchema = z.enum(SITE_LANGUAGES);

/**
 * 헤더의 KR | EN 버튼: 고른 언어를 쿠키에 저장합니다.
 * 로그인과 상관없는 화면 설정이라 인증 검사는 없습니다. 쿠키를 바꾸면 Next.js가 지금 화면을 다시 그립니다.
 */
export async function setSiteLanguageAction(formData: FormData): Promise<void> {
  const parsed = siteLanguageSchema.safeParse(formData.get("language"));
  if (!parsed.success) return;
  await saveSiteLanguage(parsed.data);
}
