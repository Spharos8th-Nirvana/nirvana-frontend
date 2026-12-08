"use client";

import { useSyncExternalStore } from "react";
import type { FavoriteCard, FavoriteTargetType } from "@/features/favorite/types/favorite";

const STORAGE_KEY = "nirvana:favorites";
const EMPTY: FavoriteCard[] = [];
let cache: FavoriteCard[] | null = null;
const listeners = new Set<() => void>();

function read(): FavoriteCard[] {
  if (cache) return cache;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    cache = saved ? (JSON.parse(saved) as FavoriteCard[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: FavoriteCard[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장 공간이 막혀 있어도 현재 화면에서는 상태를 갱신합니다.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useIsFavorite(type: FavoriteTargetType, uuid: string) {
  return useFavorites().some((item) => item.targetType === type && item.targetUuid === uuid);
}

export type FavoriteNotice = { name: string; added: boolean; at: number };
const noticeListeners = new Set<(notice: FavoriteNotice) => void>();

export function subscribeFavoriteNotice(listener: (notice: FavoriteNotice) => void) {
  noticeListeners.add(listener);
  return () => noticeListeners.delete(listener);
}

function publishNotice(name: string, added: boolean) {
  const notice = { name, added, at: Date.now() };
  noticeListeners.forEach((listener) => listener(notice));
}

export function toggleFavorite(target: Omit<FavoriteCard, "createdAt">) {
  const list = read();
  const exists = list.some((item) => item.targetType === target.targetType && item.targetUuid === target.targetUuid);
  write(exists
    ? list.filter((item) => item.targetType !== target.targetType || item.targetUuid !== target.targetUuid)
    : [{ ...target, createdAt: new Date().toISOString() }, ...list]);
  publishNotice(target.name, !exists);
  return !exists;
}

export function removeSavedFavorite(type: FavoriteTargetType, uuid: string) {
  const item = read().find((favorite) => favorite.targetType === type && favorite.targetUuid === uuid);
  write(read().filter((favorite) => favorite.targetType !== type || favorite.targetUuid !== uuid));
  if (item) publishNotice(item.name, false);
}
