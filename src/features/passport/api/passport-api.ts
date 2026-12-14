import "server-only";

import { serverApiData } from "@/lib/api/api-response";
import { STAMP_DESIGN_MEDIA_BY_TEMPLE } from "@/features/passport/data/stamp-designs";
import type {
  MyPassport,
  PassportTemple,
  PassportTempleSource,
  StampCard,
  StampResponse,
} from "@/features/passport/types/passport";

/**
 * 패스포트 API (program-temple 서비스). 일반 회원(USER)만 부를 수 있고, 로그인 토큰은 serverApiRequest가 붙입니다.
 * 스탬프 응답에는 사찰 이름·지역·위치와 그림 주소가 없어서, 페이지가 넘겨 준 공개 사찰 목록과 합칩니다.
 */

/** 내가 받은 스탬프 (API 응답 그대로) */
export async function getMyStamps(): Promise<StampResponse[]> {
  return serverApiData<StampResponse[]>("/api/v1/passports/me/stamps");
}

/**
 * 스탬프 도안 그림 주소. 도안은 media 서비스에 media/{mediaUuid}.png 로 올라갑니다. [백엔드 확인: 확장자]
 * 서버 환경변수(MEDIA_CDN_BASE_URL)를 읽으므로 서버에서만 씁니다. 주소를 만들 수 없으면 null입니다.
 */
function toStampImageUrl(mediaUuid: string): string | null {
  const base = process.env.MEDIA_CDN_BASE_URL;
  if (!base || !base.startsWith("https://") || !mediaUuid) return null;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}media/${encodeURIComponent(mediaUuid)}.png`;
}

/** 받지 않은 사찰의 도안 윤곽 그림 주소 [시연용 임시: data/stamp-designs.ts] */
function toDesignImageUrl(templeUuid: string): string | null {
  const mediaUuid = STAMP_DESIGN_MEDIA_BY_TEMPLE[templeUuid];
  return mediaUuid ? toStampImageUrl(mediaUuid) : null;
}

function toPassportTemple(temple: PassportTempleSource): PassportTemple {
  return {
    templeUuid: temple.templeUuid,
    name: temple.name,
    regionCode: temple.region,
    latitude: temple.latitude ?? null,
    longitude: temple.longitude ?? null,
    // 공개 도안 API가 없어 시연용 정적 목록에서 찾습니다. 목록에 없으면 공통 윤곽으로 보여 줍니다.
    stampImageUrl: toDesignImageUrl(temple.templeUuid),
    clue: null,
  };
}

/**
 * 내 패스포트: 받은 스탬프(먼저 받은 순서) + 전체 사찰 목록.
 * temples는 페이지가 공개 사찰 목록(GET /api/v1/temples)에서 넘겨 줍니다.
 */
export async function getMyPassport(temples: PassportTempleSource[]): Promise<MyPassport> {
  const stamps = await getMyStamps();
  const templeByUuid = new Map(temples.map((temple) => [temple.templeUuid, temple]));

  const cards = stamps
    .map((stamp): StampCard => ({
      stampUuid: stamp.stampUuid,
      templeUuid: stamp.templeUuid,
      templeName: templeByUuid.get(stamp.templeUuid)?.name ?? stamp.templateName,
      templateName: stamp.templateName,
      thumbnailUrl: toStampImageUrl(stamp.mediaUuid),
      issuedAt: stamp.issuedAt,
    }))
    .toSorted((a, b) => a.issuedAt.localeCompare(b.issuedAt));

  return { stamps: cards, temples: temples.map(toPassportTemple) };
}
