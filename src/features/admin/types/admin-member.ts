/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-member.ts
 * 화면: 관리자 회원 관리 (/admin/members) 에서 쓰는 "회원 한 명"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 회원 한 명이 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-members.ts(임시 데이터)에 있습니다.
 * - TypeScript가 이 모양을 보고, 칸 이름을 틀리거나 빠뜨리면 미리 빨간 줄로 알려 줍니다.
 *
 * [값의 출처 — 임시]
 * - 회원 유형·가입 방식·계정 상태의 값은 Figma "3. 회원 관리" 화면의 메모·표 글자를 그대로 썼습니다.
 * - 팀 규칙상 칸 이름과 값은 DB 설계(DDL)를 따라야 합니다. DDL을 받으면 이 파일을 먼저 고칩니다. (확인 필요)
 *   (팀의 다른 타입 파일은 DB의 영어 코드, 예: "MALE", "CARD" 를 씁니다. 지금은 DDL이 없어 지어내지 않았습니다)
 *
 * [연결점]
 * - 이 모양을 쓰는 곳:
 *     src/features/admin/data/admin-members.ts (임시 데이터)
 *     src/features/admin/components/organisms/AdminMemberTable.tsx (회원 표)
 *     src/features/admin/components/organisms/AdminMemberRestrictionPanel.tsx (이용 제한 칸) — Issue #18
 * - 본보기로 삼은 팀 코드: src/features/booking/types/booking.ts (type + 줄마다 설명 방식)
 * ─────────────────────────────────────────────────────────────
 */

/** 회원 유형. Figma 메모 "일반 / 사찰" (DDL 확인 후 변경 가능) */
// | 는 "또는"이라는 뜻입니다. 이 값들 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminMemberType = "일반" | "사찰";

/** 가입 방식. Figma 메모 "일반 / 카카오 / 구글 / 네이버" (DDL 확인 후 변경 가능) */
export type AdminMemberJoinMethod = "일반" | "카카오" | "구글" | "네이버";

/** 계정 상태. Figma 표 기준 5가지 (DDL 확인 후 변경 가능) */
// ★ 변경: Figma 표에 있는 "탈퇴 대기", "탈퇴" 를 추가했습니다. (Issue #18)
export type AdminMemberStatus = "정상" | "비활성" | "이용 제한" | "탈퇴 대기" | "탈퇴";

/** 회원 목록 표의 한 줄(회원 한 명) */
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
// type 이름 = { 칸이름: 값의 종류; ... } 모양으로 정합니다.
export type AdminMember = {
  /** 회원을 서로 구분하는 번호. 표의 key 로 씁니다. (DB 기본키 이름은 DDL 확인 필요) */
  id: string;
  /** 이메일. 표 1번째 칸 */
  email: string;
  /** 이름. 표 2번째 칸 */
  name: string;
  /** 회원 유형. 표 3번째 칸 (위 AdminMemberType 중 하나) */
  memberType: AdminMemberType;
  /** 가입 방식. 표 4번째 칸 (위 AdminMemberJoinMethod 중 하나) */
  joinMethod: AdminMemberJoinMethod;
  /** 가입일. 표 5번째 칸. "2026.11.01" 처럼 화면에 보일 글자 그대로 (임시) */
  joinedAt: string;
  /** 계정 상태. 표 6번째 칸 (위 AdminMemberStatus 중 하나) */
  status: AdminMemberStatus;
  /** ★ 변경: 마지막 로그인 날짜. 오른쪽 "이용 제한 / 해제" 칸의 대상 회원 정보에 보입니다. (임시) */
  lastLoginAt: string;
  /**
   * ★ 변경: 탈퇴 요청일. 계정 상태가 "탈퇴 대기"일 때만 있는 값입니다. (임시)
   * 이름 뒤의 ? 는 "있을 수도, 없을 수도 있는 칸"이라는 뜻입니다. (다른 상태의 회원은 이 칸을 비워 둠)
   */
  withdrawalRequestedAt?: string;
};
