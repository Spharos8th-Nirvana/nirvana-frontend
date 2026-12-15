# Auth Feature

회원가입 흐름(① 약관 동의 → ② 이메일 인증 → ③ 가입 정보 입력 → ④ 가입 완료)과 이메일 로그인 화면을 관리합니다.

## 데이터 기준

- 입력 항목·규칙·오류 코드는 백엔드 회원가입 연동 문서, API 명세, DB DDL(`userAccounts`, `userProfiles`, `marketingConsents`)을 따릅니다. Figma는 화면 배치 참고용입니다.
- 화면의 입력 검사는 사용자를 돕기 위한 것이고, 최종 검증은 Backend가 합니다. 이름·비밀번호 규칙은 백엔드 가입 API와 **같은 규칙**으로 검사합니다.
- 비밀번호, 인증번호, 가입 토큰은 주소(URL)·브라우저 저장소·콘솔에 남기지 않습니다. 단계와 입력값은 화면 안 상태로만 관리하며 새로고침하면 처음부터 시작합니다.

## 회원가입 규칙

| 항목        | 규칙                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 필수 약관   | 만 14세 이상, 서비스 이용약관, 개인정보 수집·이용 (문구는 `data/signup-terms.ts`, 버전 저장 없음)                                                                         |
| 이메일 인증 | 인증번호 6자리, 발송 후 5분 유효, 재발송은 1분 뒤. 인증 성공 시 가입 토큰 발급, 인증 성공 후 30분 동안 한 번만 사용                                                       |
| 비밀번호    | 8자 이상, 영문 대문자·영문 소문자·숫자·특수문자(`!@#$%^&*`) 중 3종류 이상 (최대 64자·UTF-8 72바이트)                                                                      |
| 이름        | 대한민국: 한글 음절만 / 그 외 국가: 한글 불가, 다른 언어 문자·결합 부호·안쪽 공백·`-` `'` `’` `.` 허용 / 공통: 숫자·이모지 불가, 최대 100자                               |
| 닉네임      | 가입 때 받지 않음. 가입 후 백엔드가 랜덤으로 만들어 Kafka로 Member 프로필에 저장                                                                                          |
| 휴대폰      | 국가번호 없이 국내 휴대폰 번호 숫자 10~11자리, 하이픈·공백은 입력할 때 자동 제거                                                                                          |
| 마케팅 수신 | SMS·이메일 각각 선택, 기본 선택 없음. 고르지 않으면 요청에 넣지 않음                                                                                                      |
| 가입 응답   | `201 Created` 응답에 `data.userUuid`와 `data.status`가 포함됩니다. `data.status`는 `PENDING_REGISTRATION`입니다. 자동 로그인 없이 가입 완료 화면에서 로그인을 안내합니다. |

비밀번호·이름·휴대폰 규칙은 회원정보 수정에서도 쓰므로 `src/shared/utils/validate-user.ts`에 있습니다. 화면의 비밀번호 체크 목록도 이 파일의 `passwordRules`를 읽어서 그립니다. 이메일·인증번호처럼 회원가입에만 쓰는 규칙은 `utils/validate-signup.ts`에 있습니다.

## 로그인 규칙

| 항목          | 규칙                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 방식          | 이메일·비밀번호. 백엔드가 응답 본문으로 토큰을 주면 Next 서버(`actions/auth.ts`)가 HttpOnly·SameSite=Lax 쿠키에 보관한다(배포에서는 Secure)         |
| 토큰 전달     | Next 서버가 쿠키의 Access 토큰을 `Authorization: Bearer`로 Gateway에 보낸다(`lib/api/server-api-client.ts`). 브라우저 JavaScript는 토큰을 못 읽는다 |
| 재발급        | 화면을 그리기 전: Access 쿠키가 끝났고 Refresh 쿠키만 있으면 `proxy.ts`가 미리 재발급. Server Action: 401이면 재발급 1번 → 원래 요청 1번 다시       |
| 재발급 실패   | 쿠키 2개 삭제(로그인 전 상태)                                                                                                                       |
| 로그인 필요   | 마이페이지(`/mypage` 이하)에 로그인 없이 들어오면 `proxy.ts`가 `/login?next=원래 주소`로 보낸다. 로그인 성공 시 `next`로 돌아가고 없으면 홈         |
| 돌아갈 주소   | `next`는 우리 사이트 안 주소만 허용(`utils/redirect-path.ts`). `//`·`/\`로 시작하거나 다른 사이트·`/login`이면 홈으로 이동(Open Redirect 방지)      |
| 로그아웃      | `POST /api/v1/auth/logout` → 쿠키 삭제 → 홈. 백엔드 요청이 실패해도 쿠키는 지운다                                                                   |
| 헤더 상태     | `(user)/layout.tsx`가 `GET /api/v1/auth/me`로 확인해서 헤더에 로그인 전·후를 넘긴다                                                                 |
| 실패 안내     | 비밀번호 틀림은 "이메일 또는 비밀번호를 확인해 주세요." — 어느 쪽이 틀렸는지 알려 주지 않는다. 정지·심사 중·잠김은 각각 안내(`hooks/useLoginForm`)  |
| 성공 후       | 홈(`/`)으로 이동                                                                                                                                    |
| 비밀번호 찾기 | `/login/password-reset`: 이메일 인증번호 → 새 비밀번호 → 완료. 원래 비밀번호를 알려 주지 않고 새로 정한다. 가입 여부는 알려 주지 않는다             |
| 자리만 둔 것  | SNS 로그인(구글·네이버·카카오) — 비활성, 준비 중                                                                                                    |
| 두지 않는 것  | 로그인 상태 유지(Refresh 토큰으로 유지됨), 아이디(이메일) 찾기(이메일이 아이디이고 휴대폰 인증이 없음)                                              |

## QR 데모 로그인

시연용 `GET /qr-login?key=...`(`app/(user)/qr-login/route.ts`)는 key가 서버 환경변수 `QR_LOGIN_KEY`와 맞으면 `QR_DEMO_EMAIL`·`QR_DEMO_PASSWORD`로 `api/login-api.ts`의 `login`을 불러 새로 로그인하고, 같은 토큰 쿠키(`lib/auth/auth-cookies.ts`)에 저장한 뒤 홈(`/`)으로 보냅니다. 환경변수가 하나라도 없거나 key가 다르거나 로그인에 실패하면 로그인하지 않고 `/login`으로 보냅니다. key는 상수 시간으로 비교하고, 실제 값은 배포 환경변수에만 둡니다.

## 비밀번호 변경·회원 탈퇴 (마이페이지 회원정보 수정)

| 항목          | 규칙                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| 비밀번호 변경 | 지금 비밀번호 + 새 비밀번호(회원가입과 같은 규칙, 지금 비밀번호와 달라야 함) + 확인. 성공하면 칸을 비운다           |
| 회원 탈퇴     | 확인 창에서 안내 동의 체크 후 신청 → 계정이 `WITHDRAWN_PENDING`(탈퇴 대기). 유예 기간·로그아웃 처리는 [백엔드 확인] |
| 화면 위치     | `components/organisms/PasswordChangeForm`, `WithdrawalSection`. `app/(user)/mypage/profile/page.tsx`가 조립         |
| 소셜 로그인   | SNS로 가입한 계정(`signupType: SOCIAL`)은 비밀번호가 없어서 변경 칸 대신 안내를 보여 준다                           |

## API 연결 상태

회원가입은 `src/actions/signup.ts`에서 Zod로 입력을 검증한 뒤 `api/signup-server-api.ts`를 통해 Auth에 요청합니다. 인증번호 발송·확인·가입에는 로그인 토큰을 보내지 않습니다.

비밀번호 변경은 `src/actions/password.ts`에서 입력과 로그인을 다시 확인한 뒤 `api/account-api.ts`로 Auth `PUT /api/v1/auth/me/password`를 부릅니다. 성공하면 지금 브라우저의 로그인은 유지되고 다른 브라우저의 로그인은 끊깁니다. 지금 비밀번호가 틀리면 `PASSWORD_MISMATCH`(400), SNS 가입 계정이면 403입니다.

비밀번호 찾기는 `src/actions/password-reset.ts`에서 입력을 다시 확인한 뒤 `api/password-reset-api.ts`로 Auth를 부릅니다(로그인 토큰 없음). 인증번호 받기(`POST /api/v1/auth/password-reset/email-verification/send`)는 가입하지 않은 이메일이어도 성공으로 답하므로 화면도 같은 문구를 보여 줍니다. 인증번호 확인(`…/verify`)으로 받은 재설정 증빙(`resetToken`, 30분·1회용)은 화면으로 보내지 않고 HttpOnly 쿠키(`lib/auth/password-reset-cookie.ts`)에 보관합니다. 새 비밀번호 저장(`POST /api/v1/auth/password/reset`)에 성공하면 그 계정의 모든 로그인이 끊기므로 이 브라우저의 로그인 쿠키도 지웁니다.

`api/login-api.ts`(로그인·로그아웃·내 계정)는 실제 API를 부릅니다. 서버 전용이라 화면에서 직접 부르지 않고 `actions/auth.ts`를 거칩니다.

## Component layers

- `components/atoms`
  - `SocialLoginIcons`: SNS 로그인 로고 (구글·네이버·카카오)
- `components/organisms`
  - `LoginForm`: 이메일 로그인 (`hooks/useLoginForm`), SNS 로그인, 비밀번호 찾기 링크
  - `PasswordResetForm`: 비밀번호 찾기 단계(이메일 → 인증번호 → 새 비밀번호 → 완료) (`hooks/usePasswordResetForm`)
  - `SignupProgress`: 진행 단계 (① ② ③)
  - `SignupTermsStep`: ① 필수 약관 동의
  - `EmailVerificationStep`: ② 이메일 인증 (`hooks/useEmailVerification`)
  - `SignupInfoForm`: ③ 가입 정보 입력 (`hooks/useSignupForm`). 순서는 이름·성별 → 국가·휴대폰 → 비밀번호 → 이메일 (회원정보 수정과 같음)
  - `SignupComplete`: ④ 가입 완료 (이름으로 인사 + 입력 정보 요약)
- `components/templates/SignupFlowTemplate`: 단계 전환, 이메일·가입 토큰 보관, 단계가 바뀔 때 스크롤·포커스 처리
- `app/(user)/signup`: 약관 데이터를 template에 넘기고 페이지를 조립
- `app/(user)/login`: 로그인 페이지 (서버에서 그리고, `LoginForm`만 브라우저에서 동작)

입력 칸·버튼·선택박스는 `src/shared/components/ui`(`FormField`, `Button`, `SelectField`)를, 국가 목록은 `src/shared/data/countries`를 사용합니다.

## 확인 필요

- 백엔드 내부의 휴대폰 저장 형식 확인
- 이름 검증 정규식을 백엔드와 한 글자씩 맞추기
- 비밀번호 최대 64자·72바이트, 이름 최대 100자 유지 여부
