import type messages from "../../messages/ko.json";
import type { SiteLanguage } from "@/shared/utils/site-language";

/** next-intl 타입: 언어 값과 글자 키를 검사합니다. (한국어 파일이 기준) */
declare module "next-intl" {
  interface AppConfig {
    Locale: SiteLanguage;
    Messages: typeof messages;
  }
}
