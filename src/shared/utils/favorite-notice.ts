/**
 * 찜 알림(화면 아래 토스트)을 보내고 받습니다.
 * 하트 버튼·마이페이지 즐겨찾기가 보내고, (user) 레이아웃의 FavoriteToast가 받아서 보여 줍니다.
 */
type FavoriteNoticeInput =
  { kind: "added" | "removed" } | { kind: "error"; message: string; loginHref: string | null };

export type FavoriteNotice = FavoriteNoticeInput & { at: number };

const listeners = new Set<(notice: FavoriteNotice) => void>();

export function subscribeFavoriteNotice(listener: (notice: FavoriteNotice) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishFavoriteNotice(input: FavoriteNoticeInput) {
  const notice: FavoriteNotice = { ...input, at: Date.now() };
  listeners.forEach((listener) => listener(notice));
}
