# Layout Components

여러 페이지에서 공통으로 사용하는 화면 틀을 둡니다.

- 헤더, 푸터, 전역 내비게이션
- 페이지 컨테이너와 공통 레이아웃

특정 기능에서만 사용하는 UI는 해당 기능의 `features/<feature>/components`에 둡니다.

## 화면 틀 언어 (KR | EN)

- 헤더·푸터·모바일 메뉴만 영어로 바꿀 수 있습니다. 본문 화면과 백엔드에서 오는 내용은 한국어입니다.
- KR | EN 버튼은 `actions/site-language`로 언어를 쿠키(`nirvana_lang`)에 저장합니다. 주소는 바뀌지 않습니다.
- `(user)/layout.tsx`가 `lib/site-language`로 쿠키를 읽어 헤더·푸터에 넘깁니다. 값이 없거나 잘못되면 한국어입니다.
- 글자는 `site-layout-messages.ts`에 한국어·영어를 나란히 둡니다. 페이지는 `lang="ko"`로 두고, 영어일 때 헤더·푸터에만 `lang="en"`을 붙입니다.
