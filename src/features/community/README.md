# Community Feature

커뮤니티 게시글, 공지, 댓글 UI와 기능 전용 상태·데이터를 관리합니다.

## Component layers

- `components/atoms`: 댓글 아바타처럼 작은 기능 전용 표시 요소
- `components/molecules`: 댓글 항목, 작성 폼, 목록 메뉴처럼 작은 UI를 조합한 요소
- `components/organisms`: 댓글 영역, 게시글 표처럼 기능 단위 화면 영역
- `components/templates`: 기능 organism을 화면 순서로 조립하고 상호작용 상태를 연결
- `app/(user)/community`: URL과 서버 렌더링 진입점 관리

## 커뮤니티 글 읽기 (API 연결)

- `api/community-api.ts`(서버 전용): 수정 `PATCH /api/v1/posts/{postUuid}`, 삭제 `DELETE /api/v1/posts/{postUuid}`, 게시판 `GET /api/v1/boards`, 카테고리 `GET /api/v1/boards/{boardCode}/categories`, 목록 `GET /api/v1/boards/{boardCode}/posts`, 상세 `GET /api/v1/posts/{postUuid}`, 댓글 목록 `GET /api/v1/posts/{postUuid}/comments`. 로그인 쿠키가 있으면 Bearer 토큰을 붙입니다(`mine`, `canWrite`가 요청자 기준으로 옴)
- `types/community.ts`: 백엔드 커뮤니티 API 문서(2026-11-30) 응답 모양
- 목록(`/community`): 조건은 주소에 담습니다. `?category=<카테고리 UUID>&keyword=<제목 검색, 50자>&sort=likes&page=2` (화면 쪽 번호는 1부터, API는 0부터). 게시판이 없거나 서버에 연결할 수 없으면 표 자리에 안내 문구를 보입니다
- 상세(`/community/[postUuid]`): 없는 글, 삭제·숨김 글(`viewable: false`), 서버 오류를 각각 안내합니다. 본문 HTML은 `sanitizeContentHtml`로 정리합니다
- 댓글: 답글은 `replies`를 따라 깊이 2까지 들여 씁니다. 삭제·숨김 댓글은 답글이 남아 있을 때만 "삭제된 댓글입니다"로 자리를 보입니다
  - 좋아요: `PUT`·`DELETE /api/v1/comments/{commentUuid}/like` (`hooks/useCommentLike`, 응답의 수·상태로 화면을 맞춤). 처음 상태는 댓글 목록의 `likeCount`·`likedByMe`
  - 내 댓글(`mine`) 수정 `PATCH /api/v1/comments/{commentUuid}`·삭제 `DELETE /api/v1/comments/{commentUuid}` (`hooks/useCommentEdit`). 성공하면 글 상세를 다시 그립니다. 삭제·숨김 댓글에는 버튼을 두지 않습니다
  - 요청은 `src/actions/community-post.ts`의 Server Action에서 입력값을 다시 확인한 뒤 보냅니다
- 목록 표: 제목 옆에 말풍선 아이콘 + 댓글 수, 하트 아이콘 + 좋아요 수 (`atoms/CommunityIcons`, 공지사항 목록은 숨김)
- 날짜는 공통 날짜 표시 함수 `shared/utils/format-date.ts`(한국 시간)로 보여 줍니다
- 아직 임시: 고정 공지·공지사항·자주 묻는 질문은 임시 데이터입니다

## 커뮤니티 글쓰기 (`/community/write`)

- 목록의 글쓰기 버튼(표 아래, 연필 아이콘)과 글쓰기 화면은 게시판의 `canWrite`가 true일 때만 보입니다. 비회원이면 "로그인한 회원만 글을 쓸 수 있어요"가 나옵니다
- `templates/CommunityWriteTemplate` + `hooks/useCommunityPostForm`: 카테고리(게시판이 카테고리를 쓰면 필수), 제목(200자), 내용(공통 에디터 `shared/components/editor/RichTextEditor`, 사진 버튼 없음). 등록하면 그 글 상세로, 임시저장하면 완료 화면(내가 쓴 글로 링크)
- `utils/validate-post.ts`: Zod 입력 규칙. 화면 검사와 Server Action 검사에 함께 씀
- `src/actions/community-post.ts`의 `createCommunityPostAction`: 입력을 다시 검사하고 `POST /api/v1/boards/{boardCode}/posts`(`status` DRAFT·PUBLISHED)를 부릅니다. 401·403·400 등은 화면 문구로 바꿔 돌려줍니다
- 로그인 토큰은 `serverApiRequest`가 HttpOnly 쿠키에서 꺼내 붙입니다

## 커뮤니티 글 수정·삭제

- 작성자 메뉴: 상세 응답의 `mine`이 true일 때 글 정보 줄 오른쪽에 수정·삭제가 보입니다(`CommunityArticle`의 `actions`). 화면 표시용 조건일 뿐입니다
- 서버 확인: `src/dal/community-post.ts`의 `getOwnedCommunityPost`가 ① 글 번호 모양 ② 로그인 쿠키 ③ 상세 API의 `mine`(요청자 기준)을 확인합니다. 수정 화면과 두 Server Action이 매번 부르고, 백엔드도 수정(작성자만)·삭제(작성자·ADMIN)를 최종 확인합니다
- 수정(`/community/[postUuid]/edit`): 글쓰기 화면(`CommunityWriteTemplate`)을 `editTarget`으로 재사용. 원래 카테고리·제목·본문을 채우고 "수정 완료" 하나만 보입니다. `updateCommunityPostAction` → `PATCH /api/v1/posts/{postUuid}`. 대표 이미지(`thumbnailMediaUuid`)는 본문에 그 사진이 남아 있을 때만 그대로 보냅니다(빼고 보내면 백엔드가 비움). 공개 글은 상세로, 임시저장 글은 내가 쓴 글로 이동
- 삭제: `molecules/DeletePostButton`(확인 대화상자) → `deleteCommunityPostAction` → `DELETE /api/v1/posts/{postUuid}`(204). 상세에서는 커뮤니티 목록으로, 마이페이지 패널에서는 패널을 닫고 목록을 새로 고칩니다
- 이번에 하지 않은 것: 임시저장 글 공개(`POST /api/v1/posts/{postUuid}/publish`), 공지 글 수정·삭제

의존 방향은 atom에서 template 쪽으로만 흐릅니다. 게시글·공지 데이터와 타입은 이 feature 안에 두고, 다른 기능에서 재사용이 확인된 UI만 shared로 올립니다.

## 마이페이지 게시글 (`/mypage/posts`)

- `templates/MyPostsTemplate` + `organisms/MyPostList` + `organisms/MyPostDetailPanel`: 내가 쓴 글 목록(게시판 모양: 분류 / 제목 [댓글 수] / 날짜 / 조회, 768px보다 좁으면 카드). 줄을 누르면 오른쪽 패널에서 미리보기(예약 상세 패널과 같은 방식, 임시저장·숨김 글도 볼 수 있음). 패널 아래: 커뮤니티에서 보기(공개 글만), 수정(글 수정 화면으로)·삭제(확인 대화상자)
- `api/my-posts-api.ts`: `GET /api/v1/posts/me?size=100` (최근 쓴 순, 임시저장·숨김 포함, 삭제 제외). 후기(`REVIEW`) 글도 함께 오지만 후기 관리에서 보므로 뺌 (API에 게시판 거르기 조건이 없어 최근 100개 중에서 거름)
- 목록 응답에 본문과 작성 시각이 없음
  - 날짜는 공개 시각(한국 시간)을 보이고, 임시저장 글은 "-"
  - 본문은 패널을 열 때 Server Action `actions/my-post.ts`가 게시글 상세(`GET /api/v1/posts/{postUuid}`)로 불러옴. 로그인·내 글인지(`dal/community-post`) 확인 후 서버에서 `sanitizeContentHtml`로 정리해 넘김
- 내가 쓴 댓글 목록은 없음 (댓글 API 없음)

## 신고 (API 계약 없음)

- 게시글·댓글 신고 화면과 요청은 만들지 않았습니다. 백엔드에 신고 API가 아직 없습니다(게이트웨이에 `/api/v1/reports/**` 경로만 예약). 서버 요청 없이 "신고가 접수됐어요"를 보여 주는 동작도 두지 않습니다
