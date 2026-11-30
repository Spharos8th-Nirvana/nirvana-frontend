# Passport Feature

마이페이지 패스포트(`/mypage/passport`)를 관리합니다. 체험을 마치고 받은 사찰 스탬프를 지도와 노트로 모아 봅니다. (임시 데이터)

## 현재 구현

- `components/templates/PassportTemplate`: 왼쪽 지도 종이 + 오른쪽 한지 노트 자리. 고른 지역을 여기서 관리합니다.
- `components/organisms/PassportMap`: 지도 종이
  - 다녀온 지역만 색을 칠하고, 모은 수가 많을수록 짙게(4단계). 안 간 지역은 점무늬
  - 다녀온 지역에 모은 수(흰 동그라미 + 갈색 숫자), 오른쪽 아래 범례
  - 제목 옆 모은 수, "전체 지도" 버튼, 지역 버튼 7개. 지역을 고르면 그 지역으로 확대하고 다녀온 사찰 이름을 보여 줍니다.
  - 울릉도·독도는 실제 위치 그대로 그립니다.
- `data/korea-map`: 시·도 경계 SVG(통계청 시·도 경계 2013을 단순화, 자유 이용), 지역별 숫자 위치와 확대 범위
- `utils/passport`: 시·도 코드 → 7개 지역 묶음, 지역별 모은 수, 색 단계, 위도·경도 → 지도 좌표, 확대 계산
- 글꼴: 제목 함렛(Hahmlet), 숫자 Fraunces. `mypage/passport/page.tsx`에서 불러 이 화면에만 씁니다.
- 데이터 기준: DB `nirvana_passport_query.stampCards` + 사찰 정보(`catalog_query.temples`의 지역·위도·경도). 받은 시각(`issuedAt`)은 UTC + 오프셋(`Z`) 형식으로 둡니다.

## 다음 작업

- 오른쪽 한지 노트와 쪽 넘김, 지도와 노트 연결, 마이페이지 메뉴 켜기 (다음 Issue)
- 패스포트 API 연결. `stampCards`에 지역이 없어서 사찰 지역·위치와 전체 사찰 목록(받지 않은 곳 포함)을 함께 받아야 함 [백엔드 확인]
