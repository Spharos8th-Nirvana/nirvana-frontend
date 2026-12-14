import "server-only";
import { cookies } from "next/headers";
import {
  SITE_LANGUAGE_COOKIE,
  parseSiteLanguage,
  type SiteLanguage,
} from "@/shared/utils/site-language";

/** 언어 쿠키는 1년 동안 기억합니다. 로그인 정보가 아니라서 만료가 길어도 됩니다. */
const SITE_LANGUAGE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export async function getSiteLanguage(): Promise<SiteLanguage> {
  return parseSiteLanguage((await cookies()).get(SITE_LANGUAGE_COOKIE)?.value);
}

export async function saveSiteLanguage(language: SiteLanguage) {
  (await cookies()).set(SITE_LANGUAGE_COOKIE, language, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SITE_LANGUAGE_MAX_AGE_SECONDS,
  });
}
