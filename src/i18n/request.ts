import { getRequestConfig } from "next-intl/server";
import { getSiteLanguage } from "@/lib/site-language/site-language-cookie";

/**
 * next-intl 설정: 요청마다 언어와 글자 묶음을 정합니다.
 * 주소(/en)로 언어를 나누지 않고, KR | EN 버튼이 저장한 쿠키로 언어를 고릅니다.
 * 글자는 messages/ko.json, messages/en.json에 둡니다.
 */
export default getRequestConfig(async () => {
  const locale = await getSiteLanguage();
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
