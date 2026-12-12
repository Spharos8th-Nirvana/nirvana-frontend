# Passport Feature

마이페이지 패스포트(`/mypage/passport`)를 관리합니다. 체험을 마치고 받은 사찰 스탬프를 지도와 노트로 모아 봅니다. (임시 데이터)

## 현재 구현

- `components/templates/PassportTemplate`: 왼쪽 지도 종이 + 오른쪽 한지 노트. 고른 지역을 여기서 관리해서 지도와 노트가 같은 지역을 보여 줍니다.
- `components/organisms/PassportMap`: 지도 종이
  - 다녀온 지역만 색을 칠하고, 모은 수가 많을수록 짙게(4단계). 안 간 지역은 점무늬
  - 다녀온 지역에 모은 수(흰 동그라미 + 갈색 숫자)
  - 제목 옆 모은 수, "전체 지도" 버튼, 지역 버튼 7개. 지역을 고르면 그 지역으로 확대하고 다녀온 사찰 이름을 보여 줍니다.
  - 본토와 제주도는 크게, 울릉도·독도는 오른쪽, 백령도는 왼쪽 끝에 따로 그립니다. (울릉도·독도는 실제 위도 그대로)
- `components/organisms/PassportNote`: 오른쪽 한지 노트 (책등을 실로 묶은 모양, 지도 종이와 같은 크기)
  - 첫 장 "사찰 패스포트" + 지역별 쪽 7개. 이전·다음 버튼과 쪽 고르기 목록
  - 쪽 넘김: 한 장이 책등을 축으로 돌며 흐려지고, 뒤로 가면 책등에서 펼쳐져 내려앉음 (Web Animations API, 0.9초). "움직임 줄이기" 설정이면 바로 바뀜
- `components/molecules/PassportNotePage`: 노트 한 쪽. 받은 스탬프는 그림과 받은 날짜(한국 시간), 받지 않은 곳은 회색 윤곽과 단서 한 줄. 칸이 많으면 이 쪽 안에서만 스크롤
- 임시 스탬프 그림: `public/images/passport/` 5장 (시안용, 돌려 씀). 진짜 이미지가 나오면 바꿉니다.
- 지도 모양 데이터는 사찰 찾기 지도와 함께 쓰려고 `src/shared/data/korea-map`으로 옮겼습니다. (시·도 경계 SVG, 지역별 숫자 위치와 확대 범위, 시·도 코드 → 7개 지역 묶음)
- `utils/passport`: 지역별 모은 수, 색 단계, 위도·경도 → 지도 좌표, 확대 계산
- 글꼴: 제목 함렛(Hahmlet), 숫자 Fraunces. `mypage/passport/page.tsx`에서 불러 이 화면에만 씁니다.
- 데이터 기준: DB `nirvana_passport_query.stampCards` + 사찰 정보(`catalog_query.temples`의 지역·위도·경도). 받은 시각(`issuedAt`)은 UTC + 오프셋(`Z`) 형식으로 둡니다.

## 다음 작업

- 진짜 스탬프 이미지로 바꾸기, 단서 문구를 어디서 받을지 [기획·백엔드 확인]
- 패스포트 API 연결. `stampCards`에 지역이 없어서 사찰 지역·위치와 전체 사찰 목록(받지 않은 곳 포함)을 함께 받아야 함 [백엔드 확인]
