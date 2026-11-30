# Favorite Feature

마이페이지 즐겨찾기(`/mypage/favorites`)를 관리합니다. (임시 데이터)

## 현재 구현

- `components/templates/MyFavoritesTemplate`: 사찰 / 프로그램 탭(개수 표시), 카드 목록, 빈 목록 안내(둘러보기 링크)
- `components/molecules/FavoriteCard`: 사진 + 작은 한 줄(사찰은 지역 이름, 프로그램은 사찰 이름) + 이름. 카드를 누르면 사찰·프로그램 상세로, 하트를 누르면 즐겨찾기 해제
- 데이터 기준: DB `favorites`(`targetType` TEMPLE / PROGRAM, `targetUuid`). 카드 내용(이름·사진)은 BFF가 사찰·프로그램 정보에서 조합해 준다고 보고, 이 기능 안에 카드 모양 그대로 둡니다. (다른 기능의 데이터를 직접 가져오지 않음)

## 다음 작업

- 즐겨찾기 API 연결 (주소·응답은 [백엔드 확인]). 사찰 지역 이름(`catalog_query.temples.regionName`)을 응답에 넣어 달라고 요청함
- 한 줄 소개가 필요하면 DB에 칸 추가를 백엔드에 요청 (지금 DB에는 긴 `introduction`만 있음, 사찰 목록의 `description`도 같은 상황)
- 사찰 목록·홈 인기 프로그램의 하트 버튼을 실제 즐겨찾기와 연결
