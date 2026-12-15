import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { login } from "@/features/auth/api/login-api";
import { saveTokenCookies } from "@/lib/auth/auth-cookies";

/** QR 데모 로그인: key가 맞으면 데모 계정으로 로그인해 홈으로, 아니면 로그인 화면으로 보낸다. */
export async function GET(request: NextRequest) {
  const expectedKey = process.env.QR_LOGIN_KEY;
  const email = process.env.QR_DEMO_EMAIL;
  const password = process.env.QR_DEMO_PASSWORD;
  const key = request.nextUrl.searchParams.get("key");

  if (!expectedKey || !email || !password || !key || !isSameKey(key, expectedKey)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    await saveTokenCookies(await login({ email, password }));
  } catch (error) {
    console.error("[auth] QR 데모 로그인에 실패했습니다.", String(error));
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.redirect(new URL("/", request.url));
}

/** 두 key를 같은 길이의 해시로 바꿔 상수 시간에 비교한다(길이도 드러나지 않게). */
function isSameKey(key: string, expectedKey: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(key), digest(expectedKey));
}
