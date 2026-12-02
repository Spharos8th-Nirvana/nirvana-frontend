# Community Feature

커뮤니티 게시글, 공지, 댓글 UI와 기능 전용 상태·데이터를 관리합니다.

## Component layers

- `components/atoms`: 댓글 아바타처럼 작은 기능 전용 표시 요소
- `components/molecules`: 댓글 항목, 작성 폼, 목록 메뉴처럼 작은 UI를 조합한 요소
- `components/organisms`: 댓글 영역, 게시글 표처럼 기능 단위 화면 영역
- `components/templates`: 기능 organism을 화면 순서로 조립하고 상호작용 상태를 연결
- `app/(user)/community`: URL과 서버 렌더링 진입점 관리

## 커뮤니티 글 읽기 (API 연결)

- `api/community-api.ts`(서버 전용): 게시판 `GET /api/v1/boards`, 카테고리 `GET /api/v1/boards/{boardCode}/categories`, 목록 `GET /api/v1/boards/{boardCode}/posts`, 상세 `GET /api/v1/posts/{postUuid}`, 댓글 목록 `GET /api/v1/posts/{postUuid}/comments`. 비회원으로 부르므로 로그인 헤더를 보내지 않습니다
- `types/community.ts`: 백엔드 커뮤니티 API 문서(2026-11-30) 응답 모양
- 목록(`/community`): 조건은 주소에 담습니다. `?category=<카테고리 UUID>&keyword=<제목 검색, 50자>&sort=likes&page=2` (화면 쪽 번호는 1부터, API는 0부터). 게시판이 없거나 서버에 연결할 수 없으면 표 자리에 안내 문구를 보입니다
- 상세(`/community/[postUuid]`): 없는 글, 삭제·숨김 글(`viewable: false`), 서버 오류를 각각 안내합니다. 본문 HTML은 `sanitizeContentHtml`로 정리합니다
- 댓글: 답글은 `replies`를 따라 깊이 2까지 들여 씁니다. 삭제·숨김 댓글은 답글이 남아 있을 때만 "삭제된 댓글입니다"로 자리를 보입니다
- 날짜는 공통 날짜 표시 함수 `shared/utils/format-date.ts`(한국 시간)로 보여 줍니다
- 아직 임시: 좋아요와 댓글 등록은 화면에서만 바뀝니다(로그인 연결 후 API 연결). 고정 공지·공지사항·자주 묻는 질문은 임시 데이터입니다

## 커뮤니티 글쓰기 (`/community/write`)

- 목록의 글쓰기 버튼과 글쓰기 화면은 게시판의 `canWrite`가 true일 때만 보입니다. 로그인 연결 전에는 비회원이라 "로그인한 회원만 글을 쓸 수 있어요"가 나옵니다
- `templates/CommunityWriteTemplate` + `hooks/useCommunityPostForm`: 카테고리(게시판이 카테고리를 쓰면 필수), 제목(200자), 내용(공통 에디터 `shared/components/editor/RichTextEditor`, 게시판이 사진을 받으면 사진 버튼). 등록하면 그 글 상세로, 임시저장하면 완료 화면(내가 쓴 글로 링크)
- `utils/validate-post.ts`: Zod 입력 규칙. 화면 검사와 Server Action 검사에 함께 씀
- `src/actions/community-post.ts`의 `createCommunityPostAction`: 입력을 다시 검사하고 `POST /api/v1/boards/{boardCode}/posts`(`status` DRAFT·PUBLISHED)를 부릅니다. 401·403·400 등은 화면 문구로 바꿔 돌려줍니다
- 사진: 게시판 `allowImage`가 true면 에디터 사진 버튼이 켜집니다(글 하나 50장). 사진만 있어도 저장할 수 있고, 사진을 올리는 중에는 저장 버튼이 "사진 올리는 중…"으로 막힙니다. 올리기는 아직 임시 동작이라 실제 저장된 글에는 사진이 남지 않습니다
- 아직 남은 것: 로그인 확인과 토큰 전달(로그인 연결 Issue). 지금은 로그인 정보 없이 요청해서 백엔드가 401로 막습니다. 실제 사진 올리기(S3)와 대표 이미지(`thumbnailMediaUuid`)

의존 방향은 atom에서 template 쪽으로만 흐릅니다. 게시글·공지 데이터와 타입은 이 feature 안에 두고, 다른 기능에서 재사용이 확인된 UI만 shared로 올립니다.

## 마이페이지 게시글 (`/mypage/posts`, 임시 데이터)

- `templates/MyPostsTemplate` + `organisms/MyPostList` + `organisms/MyPostDetailPanel`: 내가 쓴 글 목록(게시판 모양: 분류 / 제목 [댓글 수] / 날짜 / 조회, 768px보다 좁으면 카드). 줄을 누르면 오른쪽 패널에서 미리보기(예약 상세 패널과 같은 방식, 임시저장·숨김 글도 볼 수 있음). 패널 아래: 커뮤니티에서 보기(공개 글만), 수정·삭제(준비 중, 커뮤니티 글쓰기·수정·삭제 Issue에서 연결)
- `api/my-posts-api.ts`: 백엔드 `GET /api/v1/posts/me` 기준(임시저장·숨김 포함, 삭제 제외). 후기(`REVIEW`) 글은 후기 관리에서 보므로 뺌, 최근 쓴 순
- 커뮤니티에서 보기 주소는 `/community/{postUuid}`입니다. 임시 데이터의 postUuid는 실제 글이 아니라서 "게시글을 찾을 수 없습니다"가 나옵니다
- 본문 HTML은 페이지(서버)에서 `sanitizeContentHtml`로 정리해 넘김. 임시: 본문을 목록 데이터에 함께 둠(API 연결 후 패널을 열 때 글 상세 API로)
- 내가 쓴 댓글 목록은 없음 (댓글 API 없음)
