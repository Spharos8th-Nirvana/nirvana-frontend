# Review Feature

후기 작성과 후기 관리 화면을 관리합니다.

## 데이터 기준

- 후기 = DB `nirvana_community.posts`(제목 최대 200자, 내용은 정제된 HTML) + `reviewDetails`(예약 연결). 별점은 없습니다.
- 작성 자격 = `reviewEligibilities`: 체험을 마친 예약이고 `consumedAt`이 비어 있을 때만 쓸 수 있습니다. 예약 한 건에 후기 하나, 삭제하면 다시 쓸 수 없습니다.
- 지금은 임시 데이터(`data/review-eligibilities.ts`, `data/my-reviews.ts`)와 임시 API(`api/review-api.ts`)를 씁니다. 주소와 응답은 후기 API 확정 후 맞춥니다.
- 사찰·프로그램 상세의 후기 목록은 실제 API(`GET /api/v1/reviews`, `api/review-list-api.ts`)를 씁니다. 본문 없이 제목·작성자·대표 사진·공개 시각과 사찰·프로그램 UUID만 오므로, 프로그램 이름은 페이지가 붙입니다.
- 후기 상세(`/temples/[사찰]/reviews/[postUuid]`)는 게시글 상세 API(`GET /api/v1/posts/{postUuid}`)로 보여 주고, REVIEW 게시판 글만 엽니다.
- 화면 검사는 사용자를 돕기 위한 것이고, HTML 정제와 최종 검증은 Backend가 합니다. 화면에 후기 HTML을 보여 줄 때는 서버에서 `lib/sanitize-html.ts`를 거칩니다.

## HTML 에디터 (Tiptap)

- 에디터는 커뮤니티 글쓰기와 함께 쓰려고 `src/shared/components/editor/`로 옮겼습니다 (`RichTextEditor`, `RichTextEditorToolbar`). 후기는 `showImagePlaceholder`로 "사진 넣기 (준비 중)" 자리를 보입니다.
- 에디터 HTML에서 글자만 꺼내는 `getPlainText`도 `src/shared/utils/html-text.ts`로 옮겼습니다.

## Component layers

- `components/organisms/WritableReviewList`: 작성할 수 있는 후기 (체험 완료 + 아직 안 씀)
- `components/organisms/MyReviewList`: 내가 쓴 후기 (내용은 태그를 뺀 글자로 두 줄 미리보기, 수정·삭제는 준비 중)
- `components/templates/ReviewWriteTemplate`: 체험 요약, 제목, 에디터, 등록 버튼, 완료 화면
- `components/templates/ReviewManageTemplate`: 후기 관리 (위 두 목록)
- `hooks/useReviewForm`: 입력 상태, 화면 검사, 첫 오류 칸 포커스, 등록 요청
- `app/(user)/mypage/reviews`: 후기 관리
- `app/(user)/mypage/reviews/new`: 주소의 `booking`(예약 번호)으로 작성 자격을 확인하고 화면을 조립합니다.

## 돌아갈 곳 (from)

- 후기 작성 주소의 `from`으로 뒤로 가기·취소가 돌아갈 곳을 정합니다 (`utils/review-navigation.ts`).
  - `from=bookings` (예약 상세 패널에서 옴) → `/mypage?booking=예약번호` (그 예약의 패널이 열린 예약 내역)
  - `from=reviews` 또는 없음·그 밖의 값 → `/mypage/reviews`
- 받은 값을 그대로 이동 주소로 쓰지 않고 정해진 두 값만 인정합니다 (주소 조작으로 다른 사이트에 보내지 않도록).
- 등록 완료 화면의 버튼은 "후기 관리로" 하나입니다.

## 임시 동작 확인 값

- 쓸 수 있는 예약: `/mypage/reviews/new?booking=b-0003` (예약 내역의 "체험 완료" → 상세 → 후기 작성, 또는 후기 관리 → 후기 작성)
- 이미 쓴 예약: `?booking=b-0099`, `b-0098` → "후기를 쓸 수 없는 예약이에요" (내가 쓴 후기 목록에 보임)
