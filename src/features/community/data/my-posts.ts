import type { MyPost } from "@/features/community/types/my-post";

/**
 * 내가 쓴 글 임시 데이터 (로그인 임시 계정이 쓴 글). API 연결 후 삭제합니다.
 * 공개 글의 postId는 community-posts.ts의 글과 같아서 누르면 그 글 상세로 갑니다.
 */
export const myPosts: MyPost[] = [
  {
    postUuid: "p-0005",
    postId: 5,
    boardCode: "COMMUNITY",
    categoryName: "절밥 세끼",
    title: "집에서도 만들어 본 연잎밥 후기",
    status: "PUBLISHED",
    hidden: false,
    createdAt: "2026-11-21T09:10:00",
    publishedAt: "2026-11-21T09:10:00",
    viewCount: 61,
    likeCount: 15,
    commentCount: 5,
    content: `
      <p>지난번 템플스테이에서 먹었던 연잎밥이 생각나 집에서 직접 만들어 봤어요.</p>
      <h2>직접 만들어 보니</h2>
      <p>연잎의 향이 밥에 은은하게 배어들어 정말 좋았습니다.</p>
      <p>생각보다 만드는 과정도 재미있었어요.</p>
      <p>다음에는 다른 사찰 음식에도 도전해 보려고 합니다!</p>
    `,
  },
  {
    postUuid: "p-0101",
    postId: 101,
    boardCode: "COMMUNITY",
    categoryName: "절로 가는 길",
    title: "다음 달 송광사 가는 길 정리 (아직 쓰는 중)",
    status: "DRAFT",
    hidden: false,
    createdAt: "2026-11-27T22:40:00",
    publishedAt: null,
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    content: `
      <p>다음 달에 송광사 템플스테이를 가려고 가는 길을 정리하고 있어요.</p>
      <h2>기차와 버스</h2>
      <p>순천역에서 내려 버스로 갈아타면 될 것 같아요. (시간표 확인 중)</p>
    `,
  },
  {
    postUuid: "p-0102",
    postId: 102,
    boardCode: "COMMUNITY",
    categoryName: "속세 수다방",
    title: "운영 정책으로 숨겨진 글 예시",
    status: "PUBLISHED",
    hidden: true,
    createdAt: "2026-11-10T13:00:00",
    publishedAt: "2026-11-10T13:00:00",
    viewCount: 7,
    likeCount: 0,
    commentCount: 1,
    content: `<p>운영 정책에 따라 다른 사람에게는 보이지 않는 글이에요. 작성자만 볼 수 있어요.</p>`,
  },
  {
    postUuid: "p-0002",
    postId: 2,
    boardCode: "COMMUNITY",
    categoryName: "마음 수행 중",
    title: "아침 명상을 시작하고 달라진 점",
    status: "PUBLISHED",
    hidden: false,
    createdAt: "2026-11-18T07:30:00",
    publishedAt: "2026-11-18T07:30:00",
    viewCount: 36,
    likeCount: 9,
    commentCount: 2,
    content: `
      <p>요즘 매일 아침 10분씩 명상을 하고 있습니다.</p>
      <p>처음에는 가만히 앉아 있는 것조차 쉽지 않았어요.</p>
      <h2>작은 변화</h2>
      <p>명상을 시작한 뒤 하루를 조금 더 차분하게 시작할 수 있게 되었습니다.</p>
      <p>여러분은 어떤 방식으로 마음을 다스리고 계신가요?</p>
    `,
  },
  {
    // 후기도 posts에 저장되지만 후기 관리 메뉴에서 보므로 게시글 목록에서는 뺍니다.
    postUuid: "r-0001",
    postId: 0,
    boardCode: "REVIEW",
    categoryName: null,
    title: "새벽 예불에서 찾은 고요",
    status: "PUBLISHED",
    hidden: false,
    createdAt: "2026-11-16T10:20:00",
    publishedAt: "2026-11-16T10:20:00",
    viewCount: 20,
    likeCount: 5,
    commentCount: 0,
    content: "<p>후기 본문</p>",
  },
];
