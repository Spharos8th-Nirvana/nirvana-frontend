import { myPassport } from "@/features/passport/data/my-passport";
import type { MyPassport } from "@/features/passport/types/passport";

/**
 * 패스포트 API (임시 동작). 경로와 응답은 [백엔드 확인].
 * API가 연결되면 함수 안쪽만 실제 요청으로 바꿉니다.
 */

/** 내 패스포트: 받은 스탬프(먼저 받은 순서) + 전체 사찰 목록 */
export async function getMyPassport(): Promise<MyPassport> {
  return {
    stamps: myPassport.stamps.toSorted((a, b) => a.issuedAt.localeCompare(b.issuedAt)),
    temples: myPassport.temples,
  };
}
