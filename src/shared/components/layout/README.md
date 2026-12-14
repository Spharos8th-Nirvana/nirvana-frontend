# Layout Components

여러 페이지에서 공통으로 사용하는 화면 틀을 둡니다.

- 헤더, 푸터, 전역 내비게이션
- 페이지 컨테이너와 공통 레이아웃

특정 기능에서만 사용하는 UI는 해당 기능의 `features/<feature>/components`에 둡니다.

## 화면 틀 언어 (KR | EN)

- 헤더·푸터·모바일 메뉴만 영어로 바꿀 수 있습니다. 본문 화면과 백엔드에서 오는 내용은 한국어입니다.
- 번역 도구는 next-intl을 씁니다. 주소(`/en`)로 나누지 않고, 쿠키로 언어를 고릅니다.
  - KR | EN 버튼은 `actions/site-language`로 언어를 쿠키(`nirvana_lang`)에 저장합니다.
  - `src/i18n/request.ts`가 쿠키를 읽어 언어와 글자 묶음을 정합니다. 값이 없거나 잘못되면 한국어입니다.
  - 헤더(Client)는 `useTranslations`, 푸터(Server)는 `getTranslations`로 글자를 씁니다.
- 글자는 `messages/ko.json`, `messages/en.json`의 `SiteLayout`에 있습니다. 키를 더할 때는 두 파일에 함께 넣습니다. (`src/i18n/global.ts`가 한국어 파일 기준으로 키를 검사)
- 페이지는 `lang="ko"`로 두고, 영어일 때 헤더·푸터에만 `lang="en"`을 붙입니다.
- next-intl이 함께 가져오는 `@swc/core`, `@parcel/watcher`는 글자 자동 추출 기능용이라 쓰지 않습니다. 설치 스크립트는 `pnpm-workspace.yaml`의 `allowBuilds`에서 꺼 두었습니다.
