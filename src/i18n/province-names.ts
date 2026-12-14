import "server-only";
import { getTranslations } from "next-intl/server";
import messages from "../../messages/ko.json";

type ProvinceCode = keyof typeof messages.Common.provinces;

const isProvinceCode = (code: string): code is ProvinceCode => code in messages.Common.provinces;

/**
 * 시·도 이름을 지금 언어로 바꿔 주는 함수를 만듭니다.
 * 이름은 백엔드 지역 목록(한국어)에서 오고, messages에 있는 시·도 코드만 영어로 바꿉니다. 없으면 받은 이름 그대로입니다.
 */
export async function getProvinceNameTranslator() {
  const t = await getTranslations("Common.provinces");
  return (code: string, fallback: string) => (isProvinceCode(code) ? t(code) : fallback);
}
