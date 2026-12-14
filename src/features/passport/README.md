# Passport Feature

마이페이지 패스포트(`/mypage/passport`)를 관리합니다. 체험을 마치고 받은 사찰 스탬프를 지도와 노트로 모아 봅니다.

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
- 지도 모양 데이터는 사찰 찾기 지도와 함께 쓰려고 `src/shared/data/korea-map`으로 옮겼습니다. (시·도 경계 SVG, 지역별 숫자 위치와 확대 범위, 시·도 코드 → 7개 지역 묶음)
- `utils/passport`: 지역별 모은 수, 색 단계, 위도·경도 → 지도 좌표, 확대 계산
- 글꼴: 제목 함렛(Hahmlet), 숫자 Fraunces. `mypage/passport/page.tsx`에서 불러 이 화면에만 씁니다.
- 받은 시각(`issuedAt`)은 UTC + 오프셋(`Z`) 형식이고, 화면에는 한국 날짜로 보여 줍니다.

## API 연결

- `api/passport-api`: `GET /api/v1/passports/me/stamps` (program-temple, 일반 회원만). 로그인 토큰은 serverApiRequest가 붙입니다.
- 스탬프 응답에는 사찰 이름·지역·위치와 그림 주소가 없어서, 페이지가 공개 사찰 목록(`GET /api/v1/temples`)을 넘겨 `templeUuid`로 합칩니다.
- 스탬프 그림: `MEDIA_CDN_BASE_URL` + `media/{mediaUuid}.png` (서버에서만 만듦). [백엔드 확인: 확장자]
- 받지 않은 사찰은 그 사찰 도안을 회색 윤곽으로 보여 줍니다. 공개 도안 API가 없어 `data/stamp-designs`(templeUuid → mediaUuid, 2026-12-14 DB에서 옮긴 65곳)를 씁니다. [시연용 임시] 목록에 없는 사찰은 공통 점선 원입니다.
- 마이페이지: 로그인 전·만료·불러오기 실패는 안내 문구. 받은 스탬프가 없으면 제목 아래 안내 한 줄.
- 홈 간단 보기: 로그인하지 않았거나 불러오지 못하면 숨깁니다.

## 다음 작업

- 공개 도안 API가 생기면 `data/stamp-designs`를 지우고 API로 바꾸기. 도안을 새로 등록·변경하면 지금은 이 파일을 직접 고쳐야 함 [백엔드 확인]
- 받지 않은 사찰의 단서 문구 [기획 확인]
- 임시 스탬프 그림(`public/images/passport/`)은 지금 쓰지 않음. 정리 여부 확인
