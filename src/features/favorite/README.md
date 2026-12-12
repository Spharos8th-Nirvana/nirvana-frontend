# Favorite Feature

사찰·프로그램 즐겨찾기(찜)를 관리합니다. 백엔드는 member 서비스의 즐겨찾기 API이고, 일반 회원(USER)만 쓸 수 있습니다.

## API

| 용도                                    | 요청                                                               |
| --------------------------------------- | ------------------------------------------------------------------ |
| 내 즐겨찾기 목록 (종류별, 최근 것부터)  | `GET /api/v1/favorites?targetType=TEMPLE\|PROGRAM&page=0&size=100` |
| 목록 화면 하트 상태 (한 번에 최대 50개) | `GET /api/v1/favorites/status?targetType=…&targetUuids=…`          |
| 즐겨찾기 추가 (이미 있으면 그대로)      | `POST /api/v1/favorites` `{ targetType, targetUuid }`              |
| 즐겨찾기 해제 (없어도 성공)             | `DELETE /api/v1/favorites/{targetType}/{targetUuid}`               |

- 응답에는 대상 종류·uuid·즐겨찾기한 시각만 있고 이름·사진은 없습니다.
- 백엔드는 대상 사찰·프로그램이 실제로 있는지 확인하지 않습니다.

## 현재 구현

- `api/favorite-api.ts` (서버 전용): 목록·상태·추가·해제
  - `getFavoritedUuids`: 로그인하지 않았거나 불러오지 못하면 빈 목록을 돌려줘 목록 화면은 그대로 보입니다. (모두 빈 하트)
- `src/actions/favorite.ts` `setFavoriteAction`: 입력(zod)·로그인 확인 뒤 추가 또는 해제
- 하트 버튼 `src/shared/components/ui/FavoriteButton`: 서버에서 받은 처음 상태로 그리고, 누르면 저장한 뒤 화면 아래 알림(`FavoriteToast`)을 보여 줍니다. 로그인하지 않았으면 알림에 로그인 링크가 나옵니다.
  - 쓰는 곳: 프로그램 목록(`/programs`), 홈 인기 체험, 사찰 목록(`/temples`)
- 마이페이지 즐겨찾기(`/mypage/favorites`)
  - 페이지가 즐겨찾기 목록과 사찰·프로그램·지역 목록을 함께 불러와 카드(`utils/favorite.ts` `toFavoriteCards`)를 만듭니다. (기능끼리 직접 가져오지 않도록 페이지에서 조립)
  - 카드 한 줄: 사찰은 지역 이름, 프로그램은 사찰 이름
  - 목록에서 찾지 못한 대상(판매 종료·삭제 등)은 "지금은 볼 수 없는 …" 카드로 남겨 해제만 할 수 있습니다.
  - `templates/MyFavoritesTemplate`: 사찰 / 프로그램 탭(개수), 하트로 해제, 빈 목록 안내

## 다음 작업

- 즐겨찾기·프로그램이 100개를 넘을 때 더 불러오기
- 프로그램·사찰 상세 화면의 하트
