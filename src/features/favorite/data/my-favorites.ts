import type { FavoriteCard } from "@/features/favorite/types/favorite";

/**
 * 즐겨찾기 임시 데이터 (로그인 임시 계정). API 연결 후 삭제합니다.
 * targetUuid는 지금 사찰·프로그램 임시 데이터의 id와 같아서 누르면 그 상세로 갑니다.
 */
export const myFavorites: FavoriteCard[] = [
  {
    targetType: "TEMPLE",
    targetUuid: "1",
    name: "해인사",
    caption: "경남 합천",
    imageUrl: null,
    createdAt: "2026-11-20T10:00:00",
  },
  {
    targetType: "TEMPLE",
    targetUuid: "3",
    name: "화엄사",
    caption: "전남 구례",
    imageUrl: null,
    createdAt: "2026-11-12T18:30:00",
  },
  {
    targetType: "PROGRAM",
    targetUuid: "1",
    name: "새벽 숲, 나를 깨우는 시간",
    caption: "해인사",
    imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
    createdAt: "2026-11-25T21:15:00",
  },
  {
    targetType: "PROGRAM",
    targetUuid: "3",
    name: "몸과 마음을 잇는 선무도",
    caption: "화엄사",
    imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    createdAt: "2026-11-02T08:45:00",
  },
];
