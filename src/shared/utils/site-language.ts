/**
 * 화면 틀(헤더·푸터·모바일 메뉴) 언어. 본문 화면은 아직 한국어만 있습니다.
 * 고른 언어는 쿠키에 저장하고, 값이 없거나 잘못되면 한국어로 보여 줍니다.
 */
export const SITE_LANGUAGES = ["ko", "en"] as const;

export type SiteLanguage = (typeof SITE_LANGUAGES)[number];

export const DEFAULT_SITE_LANGUAGE: SiteLanguage = "ko";

export const SITE_LANGUAGE_COOKIE = "nirvana_lang";

export function parseSiteLanguage(value: unknown): SiteLanguage {
  return SITE_LANGUAGES.find((language) => language === value) ?? DEFAULT_SITE_LANGUAGE;
}
