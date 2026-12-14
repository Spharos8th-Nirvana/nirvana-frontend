# Booking Feature

예약 흐름 중 예약 정보 입력(2단계) 화면과 입력 검사, 마이페이지의 예약 내역 화면을 관리합니다.
1단계(회차·인원 선택)는 프로그램 상세의 `features/program`이 맡고, 선택한 회차와 인원만 주소로 넘겨받습니다.

## 데이터 기준

- 입력 항목과 필수 여부는 DB DDL(`nirvana_booking.bookings`, `bookingParticipants`, `bookingTerms`)을 따릅니다. 피그마는 화면 배치 참고용입니다.
- 지금은 임시 데이터(`data/`)를 사용합니다. 실제 요청·응답 타입은 API(Swagger) 확정 후 맞춥니다.
- 화면의 입력 검사는 사용자를 돕기 위한 것이고, 최종 검증은 Backend가 합니다.
- 개인정보(예약자·참가자 정보)는 주소(URL)나 콘솔에 남기지 않습니다.

## Component layers

- `components/atoms`: 입력 칸 묶음(라벨, 필수 표시, 오류 문구)
- `components/organisms`: 진행 단계, 예약자 정보, 참가자 정보, 약관·환불 규정, 예약 요약
- `components/templates`: organism을 화면 순서로 조립하고 입력 상태와 검사를 연결
- `app/(user)/programs/[id]/booking`: 1단계에서 넘어온 회차·인원 확인과 서버 데이터 조립

## 마이페이지 예약 내역

- 데이터: 예약 API의 내 예약 목록 `GET /api/v1/bookings/me`(최근 신청 순, 최대 100개)와 예약 상세 `GET /api/v1/bookings/{bookingUuid}/detail`. 타입(`types/booking-view.ts`)은 응답 칸 이름을 그대로 씁니다.
- `api/my-booking-api.ts`(서버 전용): 목록·상세 조회. 내 예약인지는 백엔드가 확인합니다(남의 예약이나 없는 예약은 404).
- `src/actions/my-booking.ts`의 `getMyBookingDetailAction`: 상세 패널이 열릴 때 부릅니다. 입력·로그인을 다시 확인합니다.
- 목록 API에는 체험 날짜 하나만 있어서, 종료 날짜·시작/종료 시각·결제 상태·환불 금액은 보여 주지 않습니다. 결제 기한은 백엔드 날짜·시간 형식이 바뀐 뒤 다시 보여 줍니다.
- 상태 이름, 상태 탭, 날짜·인원·전화번호 표시는 `utils/booking-status.ts`에 모았습니다. 미참석(`NOSHOW`)은 탭 없이 '전체'에서만 보입니다.
- `components/molecules/BookingStatusBadge`: 목록과 상세 패널이 함께 쓰는 상태 배지
- `components/organisms/MyBookingList`: 예약 목록. 줄 어디를 눌러도 상세 패널이 열립니다.
- `components/organisms/MyBookingDetailPanel`: 오른쪽에서 밀려 나오는 예약 상세 패널(읽기 전용). 열릴 때 상세를 불러오고, 불러오는 중·실패 안내를 보여 줍니다. 후기 작성은 후기 작성 화면으로 연결(`from=bookings`)했습니다.
- `components/molecules/ResumePaymentButton`: 결제 대기 예약의 결제하기. 결제 준비(`preparePaymentAction`) → Toss 카드 결제창으로 이어 갑니다(예약 신청은 건너뜀). 예약 상세를 불러온 뒤에 누를 수 있고, 결제창에 예약자 이름·전화번호를 채웁니다. 결제 요청 키는 패널이 열려 있는 동안 하나만 씁니다. 결제 기한이 지났는지는 백엔드가 판단합니다(`BOOKING_NOT_PAYABLE` 문구).
- `components/molecules/CancelBookingForm`: 예약 확정 예약의 예약 취소. 버튼을 누르면 확인 단계(오늘 취소 시 환불률·예상 환불 금액, 취소 사유 필수 255자 이하)가 열리고, "예약 취소하기"를 눌러야 취소합니다. 환불 안내는 예약 상세의 `refundGuide`(취소할 수 있는 예약에만 옴)를 쓰고, 최종 환불 금액은 취소 응답 값을 보여 줍니다. 취소하면 패널과 목록의 상태가 바로 '취소'로 바뀝니다.
  - `src/actions/my-booking.ts`의 `cancelMyBookingAction` → `api/my-booking-api.ts`의 `cancelMyBooking`: `POST /api/v1/bookings/{bookingUuid}/cancel`(`cancelReason`). 실제 카드 환불은 결제 서버가 처리합니다. 결제 대기 예약 취소는 화면에 두지 않았습니다(결제 기한이 지나면 자동 취소).
- `components/templates/MyBookingsTemplate`: 상태 탭, 목록, 상세 패널을 묶고 고른 탭과 열린 예약을 기억합니다.
- 화면 조립은 `app/(user)/mypage/page.tsx`가 맡습니다. 주소에 `?booking=예약번호`가 있으면 그 예약의 상세 패널을 연 채로 시작하고, 패널을 닫으면 주소를 `/mypage`로 정리합니다 (후기 작성에서 돌아올 때). 로그인하지 않았거나 목록을 불러오지 못하면 안내를 보여 줍니다.

## 예약 신청 → 결제창

- 예약 화면(`app/(user)/programs/[id]/booking`)은 로그인한 회원만 씁니다. 로그인 전이면 정보를 입력하기 전에 로그인 안내를 보여 줍니다.
- 예약 화면이 함께 불러오는 것 (둘 다 실패해도 예약은 진행할 수 있습니다)
  - 취소·환불 규정: `api/booking-api.ts`의 `getBookingRefundRules` → 예약 정보 확인 `GET /api/v1/bookings/quote`(로그인 필요 없음, 좌석 차감 없음). 실패하면 "불러오지 못했어요" 안내
  - 프로그램 상세(`app/(user)/programs/[id]`)도 같은 함수로 예약 가능한 첫 회차·성인 1명 기준 규정을 보여 줍니다. (규정은 사찰마다 하나, 사찰 규정 조회 API는 운영자 전용)
  - 회원 정보로 채우기: `features/member`의 `getMyProfile`(이름·연락처·이메일·성별·국적). 체크하면 채우고 해제하면 그 칸들을 비웁니다. 나이·지역은 회원 정보에 없어 직접 입력합니다. 실패하면 체크박스를 숨깁니다.
- 3단계 결제하기를 누르면 순서대로: 예약 신청(`src/actions/booking.ts`) → 결제 준비(`src/actions/payment.ts`) → Toss 결제창(`hooks/useTossPayment`)
  - `utils/booking-request.ts`: 화면 입력값 → 예약 신청 요청. 첫 번째 참가자가 대표 참가자이고, 빈 선택 항목은 보내지 않습니다. 금액은 보내지 않습니다(백엔드가 계산).
  - `api/booking-api.ts`(서버 전용): `POST /api/v1/bookings`(`Idempotency-Key` 헤더). 오류 코드를 안내 문구로 바꿉니다.
  - 예약·결제 요청 키는 화면이 한 번 만들어 계속 씁니다. 두 번 눌러도, 결제창을 닫고 다시 눌러도 예약·결제가 하나만 생깁니다.
  - 예약이 만들어지면 같은 예약으로만 결제를 이어 갑니다. 예약 정보 입력으로 돌아갈 수 없습니다(바꿔도 반영되지 않음).
- 결제대기 예약은 신청 3시간 뒤 결제 기한이 지나고, 그동안 같은 회차에 새 예약을 만들 수 없습니다(`DUPLICATE_PENDING_BOOKING`).
- 결제수단은 카드만 제공합니다. 가상계좌는 제공하지 않기로 했습니다.

## Toss 결제창과 카드 승인

- 방식: Toss 결제창(구버전, `tossPayments.payment()`). 결제 담당과 정한 방식입니다. Promise 방식은 모바일에서 못 써서 Redirect 방식만 씁니다.
- `hooks/useTossPayment`: SDK(`@tosspayments/tosspayments-sdk`)를 불러 카드 결제창을 엽니다. 금액·주문번호·고객 키·성공/실패 주소는 백엔드 결제 준비 응답 값을 그대로 넘깁니다. 화면을 떠나면 결제창을 닫습니다.
- `api/payment-api.ts`(서버 전용): 결제 준비 `POST /api/v1/bookings/{bookingUuid}/payments`(`Idempotency-Key` 헤더), 카드 승인 `POST /api/v1/payments/{paymentUuid}/confirm`, 결제 상세 `GET /api/v1/payments/{paymentUuid}`
- `src/actions/payment.ts`의 `preparePaymentAction`: 입력·로그인을 다시 확인하고 결제 준비를 부른 뒤, 결제창에 넘길 값을 돌려줍니다. 3단계 결제하기에서 예약 신청 다음에, 예약 내역의 결제하기에서 바로 부릅니다
- 성공 화면(`app/(user)/payments/success`): 주소의 `paymentKey`·`orderId`·`amount` 모양을 확인하고 카드 승인 API를 부릅니다. Toss의 `orderId`가 곧 우리 `paymentUuid`라서(결제 담당 확인) 승인 API 주소에 그대로 씁니다. 금액·주문번호가 맞는지는 백엔드가 최종 확인합니다. 같은 `paymentKey`로 다시 부르면 처음 결과가 와서 새로 고침해도 두 번 결제되지 않습니다
  - 결과 문구는 `utils/payment-result.ts`: 완료(SUCCEEDED) / 실패(FAILED·EXPIRED·CANCELED, 주문번호·금액 불일치) / 확인 중(APPROVING·UNKNOWN은 결제 상세를 한 번 더 확인, 서버 오류·연결 실패). 결과를 모를 때는 "실패"라고 하지 않고 다시 결제하지 말라고 안내합니다
- `utils/payment-params`: 성공·실패 주소에 붙어 온 값의 모양을 확인합니다. 실패 주소의 `message`는 누구나 바꿔 넣을 수 있어서 보여 주지 않고 `code`로 문구를 고릅니다.
- `components/organisms/PaymentResult`: 성공·실패 화면이 함께 쓰는 결과 영역 (완료 ✓ / 확인 중 … / 실패 !)
- `app/(user)/payments/success`·`fail`: 백엔드 성공·실패 주소와 같은 경로입니다. 로컬은 `http://localhost:3000`, 배포는 `https://nirvana8.life` 아래 같은 경로로 결제 담당이 설정합니다.
- 클라이언트 키는 `NEXT_PUBLIC_TOSS_CLIENT_KEY`(브라우저 공개 키)입니다. 시크릿 키는 백엔드에만 둡니다.
- 시각 주의: `paymentExpiresAt`·`approvedAt`은 기록 시각이라 팀 규칙상 Z가 붙은 UTC여야 하는데, 지금 백엔드는 Z 없이 보냅니다(`LocalDateTime`). 프론트에서 Z를 붙이거나 9시간을 더하지 않습니다. 백엔드가 `Instant`로 바꾸기로 했고, 바뀌면 `formatDateTime`으로 보여 줍니다. 지금 화면에는 보여 주지 않습니다.
- 아직 안 한 것: 내 예약 목록의 결제 상태, 로그인 뒤 보던 예약 화면으로 돌아오기
