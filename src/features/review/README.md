# Review Feature

후기 작성과 후기 관리 화면을 관리합니다.

## 데이터 기준

- 후기 = DB `nirvana_community.posts`(제목 최대 200자, 내용은 정제된 HTML) + `reviewDetails`(예약 연결). 별점은 없습니다.
- 작성 자격 = `reviewEligibilities`: 예약이 체험 완료(COMPLETED)되면 백엔드가 만듭니다. 예약 한 건에 후기 하나, 삭제하면 다시 쓸 수 없습니다.
- 마이페이지 후기는 실제 API(`api/review-api.ts`, 서버 전용)를 씁니다.
  - 작성할 수 있는 후기: 작성 가능 목록 API가 없어서 페이지가 "내 예약(`GET /api/v1/bookings/me`, 최근 100개) 중 COMPLETED" + "`GET /api/v1/reviews/written`이 false"로 만듭니다. (삭제한 후기도 쓴 것으로 옴)
  - 후기 작성 화면: 예약 상세(`GET /api/v1/bookings/{bookingUuid}/detail`)가 COMPLETED이고 아직 쓰지 않았을 때만 열립니다. 화면 안내용이고, 등록할 때 백엔드가 다시 확인합니다.
  - 등록: Server Action `src/actions/review.ts` → `POST /api/v1/reviews`. `REVIEW_NOT_ELIGIBLE`(403), `REVIEW_ALREADY_WRITTEN`(409)은 화면 문구로 바꿉니다.
  - 내가 쓴 후기: `GET /api/v1/reviews/me`(최근에 쓴 순, 최대 100개). 본문과 사찰·프로그램 이름이 오지 않아서, 이름은 페이지가 내 예약 목록에서 찾아 붙입니다. 관리자가 숨긴 후기(`hidden`)는 안내를 함께 보입니다. (작성자 본인은 숨긴 후기도 보고 수정·삭제할 수 있음)
  - 수정: `/mypage/reviews/[postUuid]/edit`. 게시글 상세(`GET /api/v1/posts/{postUuid}`)의 `mine`과 `boardCode`(REVIEW)로 내 후기인지 확인하고 제목·내용을 채웁니다(`dal/community-post`). 저장은 Server Action → `PATCH /api/v1/reviews/{postUuid}`.
  - 삭제: 확인 창 → Server Action → `DELETE /api/v1/reviews/{postUuid}`. 삭제한 후기의 예약으로는 다시 쓸 수 없어서 확인 창에 알립니다.
- 사찰·프로그램 상세의 후기 목록은 실제 API(`GET /api/v1/reviews`, `api/review-list-api.ts`)를 씁니다. 본문 없이 제목·작성자·대표 사진·공개 시각과 사찰·프로그램 UUID만 오므로, 프로그램 이름은 페이지가 붙입니다.
- 후기 상세(`/temples/[사찰]/reviews/[postUuid]`)는 게시글 상세 API(`GET /api/v1/posts/{postUuid}`)로 보여 주고, REVIEW 게시판 글만 엽니다.
  - 내 후기(`mine`)면 작성자·날짜 줄 오른쪽에 수정·삭제가 보입니다. 삭제하면 후기 관리(`/mypage/reviews`)로 이동합니다.
- 화면 검사는 사용자를 돕기 위한 것이고, HTML 정제와 최종 검증은 Backend가 합니다. 화면에 후기 HTML을 보여 줄 때는 서버에서 `lib/sanitize-html.ts`를 거칩니다.

## HTML 에디터 (Tiptap)

- 에디터는 커뮤니티 글쓰기와 함께 쓰려고 `src/shared/components/editor/`로 옮겼습니다 (`RichTextEditor`, `RichTextEditorToolbar`). 후기 사진은 커뮤니티 글쓰기와 같은 업로드(`features/media/hooks/useEditorImageUpload`)를 씁니다. 후기 게시판의 사진 허용 설정(`GET /api/v1/boards`의 `allowImage`, `api/review-api.ts`의 `isReviewImageAllowed`)이 꺼져 있거나 확인하지 못하면 "사진 넣기 (준비 중)"으로 둡니다. 대표 사진(`thumbnailMediaUuid`)은 등록·수정 때 본문 첫 번째 사진으로 보냅니다(`features/media/utils/content-media.ts`). 사진이 없으면 대표 사진도 없습니다.
- 에디터 HTML에서 글자만 꺼내는 `getPlainText`도 `src/shared/utils/html-text.ts`로 옮겼습니다.

## Component layers

- `components/organisms/WritableReviewList`: 작성할 수 있는 후기 (체험 완료 + 아직 안 씀)
- `components/molecules/ReviewNotice`: 작성·수정 화면을 열 수 없을 때의 안내
- `components/molecules/DeleteReviewButton`: 삭제 버튼 + 확인 창 (`redirectTo`를 넘기면 지운 뒤 그 주소로 이동)
- `components/organisms/MyReviewList`: 내가 쓴 후기 (제목을 누르면 후기 상세, 수정·삭제)
- `components/templates/ReviewWriteTemplate`: 작성(`mode="create"`: 체험 요약 포함)과 수정(`mode="edit"`)을 함께 그립니다. 제목, 에디터, 등록·수정 버튼, 완료 화면
- `components/templates/ReviewManageTemplate`: 후기 관리 (위 두 목록)
- `hooks/useReviewForm`: 입력 상태, 화면 검사, 첫 오류 칸 포커스, 등록·수정 요청(Server Action)
- `app/(user)/mypage/reviews`: 후기 관리. 예약과 후기 데이터를 합칩니다. (feature끼리 직접 부르지 않도록 페이지에서 조립)
- `app/(user)/mypage/reviews/new`: 주소의 `booking`(예약 UUID)으로 작성할 수 있는지 확인하고 화면을 조립합니다.
- `app/(user)/mypage/reviews/[postUuid]/edit`: 내 후기인지 확인하고 수정 화면을 조립합니다.

## 돌아갈 곳 (from)

- 후기 작성 주소의 `from`으로 뒤로 가기·취소가 돌아갈 곳을 정합니다 (`utils/review-navigation.ts`).
  - `from=bookings` (예약 상세 패널에서 옴) → `/mypage?booking=예약번호` (그 예약의 패널이 열린 예약 내역)
  - `from=reviews` 또는 없음·그 밖의 값 → `/mypage/reviews`
- 받은 값을 그대로 이동 주소로 쓰지 않고 정해진 두 값만 인정합니다 (주소 조작으로 다른 사이트에 보내지 않도록).
- 등록 완료 화면의 버튼은 "후기 관리로" 하나입니다.
