# Notification Feature

사용자 앱 알림(예약·결제·환불·댓글)을 보여 줍니다. 백엔드는 notification 서비스이고, 로그인한 사용자 본인의 알림만 다룹니다.

## API

| 용도                                | 요청                                                  |
| ----------------------------------- | ----------------------------------------------------- |
| 내 알림 목록 (최신순, page는 0부터) | `GET /api/v1/notifications?page=0&size=20`            |
| 안 읽은 알림 수                     | `GET /api/v1/notifications/unread-count`              |
| 알림 하나 읽음 (읽은 알림을 돌려줌) | `PATCH /api/v1/notifications/{notificationUuid}/read` |
| 모두 읽음                           | `PATCH /api/v1/notifications/read-all`                |

- 제목·내용은 백엔드가 템플릿으로 완성해서 줍니다.
- 눌렀을 때 갈 곳은 `targetType`·`targetUuid`로 프론트가 정합니다.

## 현재 구현

- `api/notification-api.ts` (서버 전용): 목록·안 읽은 수·읽음·모두 읽음
- `src/actions/notification.ts`
  - `getUnreadNotificationCountAction`: 헤더 숫자. 로그인하지 않았거나 실패하면 null(숫자 숨김)
  - `openNotificationAction`: 읽음 처리 후 갈 곳을 돌려줌. 갈 곳은 백엔드가 준 내 알림의 대상으로만 정함
  - `readAllNotificationsAction`: 모두 읽음
- 갈 곳

| 대상           | 화면                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| BOOKING        | 예약 내역에서 그 예약 상세를 연 상태 (`/mypage?booking=…`)                                                   |
| REFUND         | 예약 내역 목록 (`/mypage`)                                                                                   |
| POST           | 후기 → 사찰 후기 상세 (내가 쓴 후기에서 사찰을 찾음), 공지 → `/community/notices/…`, 나머지 → `/community/…` |
| TEMPLE·PROGRAM | 사찰·프로그램 상세                                                                                           |

- 헤더 알림 버튼 `organisms/NotificationBell`: 로그인하면 종 아이콘과 안 읽은 수. 누르면 최근 알림 10개 창이 열립니다(페이지 이동 없음).
  - 넓은 화면은 헤더 오른쪽 아래, 휴대폰은 아래에서 올라온 창. 창 밖·Esc·닫기로 닫힘
  - 창 안에서 모두 읽음, "전체 알림 보기"(마이페이지 알림)
  - 헤더(shared)가 알림 기능을 직접 가져오지 않도록 `src/app/(user)/layout.tsx`가 `notificationSlot`으로 넘깁니다.
  - 숫자는 페이지를 옮기거나 알림을 읽으면 다시 불러옵니다(`NOTIFICATIONS_CHANGED_EVENT`). 실시간은 아닙니다.
- 마이페이지 알림(`/mypage/notifications`): `organisms/NotificationList` 전체 목록·모두 읽음·이전/다음
- 알림 한 줄(`molecules/NotificationRow`)과 열기·모두 읽음(`hooks/useNotificationActions`)은 창과 목록이 함께 씁니다.

## 알려진 한계

- 환불 알림은 이동 대상으로 환불 번호(refundUuid)만 주고, 사용자 API에는 환불 번호로 예약을 찾는 방법이 없어 예약 상세 대신 예약 내역 목록으로 갑니다. 백엔드가 예약 번호를 주면 예약 상세로 열 수 있습니다.

- 글 상세 응답에 사찰 정보가 없어, 내가 쓰지 않은 후기에 달린 답글 알림은 후기 위치를 찾지 못하고 안내만 합니다.
- 알림 설정(`/api/v1/notification-settings`)은 아직 연결하지 않았습니다.
