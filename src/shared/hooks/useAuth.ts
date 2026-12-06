"use client";

import { useSyncExternalStore } from "react";

const MOCK_SESSION_KEY = "nirvana:mock-session:v1";
const sessionListeners = new Set<() => void>();

function subscribe(listener: () => void) {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function readMockSession() {
  return sessionStorage.getItem(MOCK_SESSION_KEY) === "active";
}

function readServerSession() {
  return false;
}

/** API 연동 전 화면 확인용 상태. 토큰이나 계정 정보는 저장하지 않습니다. */
export function startMockSession() {
  sessionStorage.setItem(MOCK_SESSION_KEY, "active");
  sessionListeners.forEach((listener) => listener());
}

export function useAuth() {
  const isLoggedIn = useSyncExternalStore(subscribe, readMockSession, readServerSession);

  return { isLoggedIn };
}
