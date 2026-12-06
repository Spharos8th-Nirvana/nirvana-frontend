# Community Feature

커뮤니티 게시글, 공지, 댓글 UI와 기능 전용 상태·데이터를 관리합니다.

## 화면 시안 (Draft PR)

- 커뮤니티 목록·상세, 공지사항 목록·상세의 화면과 글쓰기 버튼을 다듬었습니다.
- `/community/write`는 후기 작성에 쓰던 HTML 서식 도구를 바탕으로 화면을 보여 줍니다. 임시저장·등록 완료 상태는 화면 미리보기이며 실제 저장하지 않습니다.
- 게시글·공지사항 목록과 상세는 아직 임시 데이터입니다. 읽기 API와 실제 인증·저장 연결은 별도 작업입니다.

## Component layers

- `components/atoms`: 댓글 아바타처럼 작은 기능 전용 표시 요소
- `components/molecules`: 댓글 항목, 작성 폼, 목록 메뉴처럼 작은 UI를 조합한 요소
- `components/organisms`: 댓글 영역, 게시글 표처럼 기능 단위 화면 영역
- `components/templates`: 기능 organism을 화면 순서로 조립하고 상호작용 상태를 연결
- `app/(user)/community`: URL과 서버 렌더링 진입점 관리

의존 방향은 atom에서 template 쪽으로만 흐릅니다. 게시글·공지 데이터와 타입은 이 feature 안에 두고, 다른 기능에서 재사용이 확인된 UI만 shared로 올립니다.

## 마이페이지 게시글 (`/mypage/posts`, 임시 데이터)

- `templates/MyPostsTemplate` + `organisms/MyPostList` + `organisms/MyPostDetailPanel`: 내가 쓴 글 목록(게시판 모양: 분류 / 제목 [댓글 수] / 날짜 / 조회, 768px보다 좁으면 카드). 줄을 누르면 오른쪽 패널에서 미리보기(예약 상세 패널과 같은 방식, 임시저장·숨김 글도 볼 수 있음). 패널 아래: 커뮤니티에서 보기(공개 글만), 수정·삭제(준비 중, 커뮤니티 글쓰기·수정·삭제 Issue에서 연결)
- `api/my-posts-api.ts`: 백엔드 `GET /api/v1/posts/me` 기준(임시저장·숨김 포함, 삭제 제외). 후기(`REVIEW`) 글은 후기 관리에서 보므로 뺌, 최근 쓴 순
- 본문 HTML은 페이지(서버)에서 `sanitizeContentHtml`로 정리해 넘김. 임시: 본문을 목록 데이터에 함께 둠(API 연결 후 패널을 열 때 글 상세 API로)
- 내가 쓴 댓글 목록은 없음 (댓글 API 없음)
