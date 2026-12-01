/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminMemberSearchBar.tsx
 * 화면: 관리자 회원 관리 (/admin/members) 맨 위의 "검색줄"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 회원을 찾을 때 쓰는 검색줄입니다. (검색어 칸 + 선택칸 3개 + 검색 버튼)
 * - 지금은 "모양만" 만듭니다. 골라도, 눌러도 아직 아무 일도 일어나지 않는 것이 정상입니다.
 *   실제로 표가 걸러지는 동작은 이후 Issue에서 만듭니다.
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼 같은 작은 요소를 "검색"이라는 하나의 역할로 묶은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "3. 회원 관리"]
 * - 흰 카드 안에 [검색] [계정 상태] [회원 유형] [가입 방식] [검색 버튼] 이 가로로 놓입니다.
 * - 각 칸 위에 작은 이름표(label)가 있습니다.
 *
 * [작동 순서]
 * 1) 페이지(members/page.tsx)가 이 부품을 화면 위쪽에 놓습니다.
 * 2) 아래 선택칸 목록(...Options 배열)을 .map() 으로 <option> 들로 만들어 보여 줍니다.
 * 3) 지금은 고르거나 눌러도 결과가 바뀌지 않습니다. (모양만)
 *
 * [연결점]
 * - 가져다 쓰는 것 (팀 공용 부품 — 쓰기만 하고 고치지 않음, admin README 규칙 5):
 *     SelectField (src/shared/components/ui/SelectField.tsx — 화살표가 안쪽에 있는 팀 표준 선택칸)
 *     Button (src/shared/components/ui/Button.tsx — 라임색 주요 버튼, 화면에서 가장 중요한 행동 하나에만)
 * - 선택칸의 값: Figma 글자 (types/admin-member.ts 와 같은 값). DB 설계(DDL) 받은 뒤 확정 (확인 필요)
 * - 쓰는 디자인 이름: bg-surface, border-border, rounded-xl, text-label-13, text-muted, text-ink, focus:border-primary
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 지금은 클릭에 반응하는 코드가 없어서 서버에서 그려도 됩니다.
 * - 나중에 검색 동작을 붙일 때 Client Component 로 바꿀지 다시 정합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 부품 (default export 라서 { } 없이 가져옵니다)
import { adminMemberStatusLabels } from "@/features/admin/types/admin-member";
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";

// 선택칸에 넣을 목록들. "전체"는 "고르지 않음"을 뜻합니다.
// value: 컴퓨터가 쓰는 값 (빈 글자 "" = 전체), label: 화면에 보이는 글자
// ★ 변경: 계정 상태에 "탈퇴 대기", "탈퇴" 를 추가했습니다. (표의 계정 상태 5가지와 맞춤, Issue #18)
const statusOptions = [
  { value: "", label: "전체" },
  ...(["ACTIVE", "INACTIVE", "SUSPENDED", "WITHDRAWN_PENDING", "WITHDRAWN"] as const).map(
    (value) => ({ value, label: adminMemberStatusLabels[value] }),
  ),
];

const memberTypeOptions = [
  { value: "", label: "전체" },
  { value: "일반", label: "일반" },
  { value: "사찰", label: "사찰" },
];

const joinMethodOptions = [
  { value: "", label: "전체" },
  { value: "GENERAL", label: "일반" },
  { value: "KAKAO", label: "카카오" },
  { value: "GOOGLE", label: "구글" },
  { value: "NAVER", label: "네이버" },
];

// 이름 붙여 내보내기: 페이지에서 import { AdminMemberSearchBar } 로 가져다 씁니다.
export function AdminMemberSearchBar() {
  return (
    // 흰 카드 상자
    // flex flex-wrap: 칸들을 가로로 나란히, 화면이 좁으면 다음 줄로 넘김
    // items-end: 칸들의 아래쪽(입력칸·버튼)을 한 줄로 맞춤
    // gap-4: 칸 사이 16px, rounded-xl: 모서리 둥글게, border: 테두리, p-5: 안쪽 여백 20px
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5">
      {/* ── 검색어 칸 ── */}
      {/* flex-1: 남는 너비를 이 칸이 가장 많이 차지, min-w-60: 최소 240px */}
      <div className="flex min-w-60 flex-1 flex-col gap-2">
        {/* label: 칸 이름표. htmlFor 와 아래 input 의 id 가 같아야 서로 연결됩니다 (이름표를 눌러도 칸에 커서가 감) */}
        <label htmlFor="admin-member-keyword" className="text-label-13 text-muted">
          검색
        </label>
        {/* input type="search": 검색용 글자 입력칸 */}
        {/* placeholder: 칸이 비어 있을 때 흐리게 보이는 안내 글자 */}
        {/* h-12 rounded-md border px-3: 팀 SelectField 와 같은 높이·모양으로 맞춤 */}
        <input
          id="admin-member-keyword"
          type="search"
          placeholder="이메일 / 이름 / 닉네임"
          className="h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── 계정 상태 선택칸 ── */}
      {/* w-40: 너비 160px */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-status" className="text-label-13 text-muted">
          계정 상태
        </label>
        {/* defaultValue="": 처음에는 "전체"가 골라져 있게 */}
        <SelectField id="admin-member-status" defaultValue="">
          {/* .map(): 목록을 하나씩 꺼내 <option>(고를 수 있는 한 줄)으로 만듭니다 */}
          {/* key: React가 줄을 구분하는 이름표 (겹치지 않는 label 을 씀) */}
          {statusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 회원 유형 선택칸 ── */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-type" className="text-label-13 text-muted">
          회원 유형
        </label>
        <SelectField id="admin-member-type" defaultValue="">
          {memberTypeOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 가입 방식 선택칸 ── */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-join-method" className="text-label-13 text-muted">
          가입 방식
        </label>
        <SelectField id="admin-member-join-method" defaultValue="">
          {joinMethodOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 검색 버튼 ── */}
      {/* 팀 Button 은 기본 type="button" 이라 눌러도 아무 일도 일어나지 않습니다 (모양만) */}
      {/* h-12 py-0: 다른 칸과 높이(48px)를 맞춤 */}
      <Button className="h-12 py-0">검색</Button>
    </div>
  );
}
