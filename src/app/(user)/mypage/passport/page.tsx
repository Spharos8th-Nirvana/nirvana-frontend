import type { Metadata } from "next";
import Link from "next/link";
import { getMyPassport } from "@/features/passport/api/passport-api";
import { passportTitleFont } from "@/features/passport/assets/passport-title-font";
import PassportTemplate from "@/features/passport/components/templates/PassportTemplate";
import type { MyPassport } from "@/features/passport/types/passport";
import { getTemples } from "@/features/temple/api/temple-api";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { primaryButtonClassName } from "@/shared/components/ui/Button";

export const metadata: Metadata = {
  title: "패스포트",
};

/** 패스포트 대신 보여 줄 안내 (로그인 필요, 불러오기 실패) */
function PassportNotice({ message, showLogin }: { message: string; showLogin: boolean }) {
  return (
    <section>
      <h2 className="font-(family-name:--font-passport-title) text-2xl font-normal text-ink">
        패스포트
      </h2>
      <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-muted">{message}</p>
        {showLogin && (
          <Link
            href={`/login?next=${encodeURIComponent("/mypage/passport")}`}
            className={`${primaryButtonClassName} mt-6`}
          >
            로그인
          </Link>
        )}
      </div>
    </section>
  );
}

/**
 * 마이페이지 패스포트 (서버에서 불러옴, 로그인 필요).
 * 스탬프 응답에는 사찰 지역·위치가 없어서, 공개 사찰 목록을 함께 불러와 넘깁니다.
 */
export default async function MyPassportPage() {
  if (!(await getAccessToken())) {
    return (
      <div className={passportTitleFont.variable}>
        <PassportNotice message="패스포트는 로그인한 뒤 볼 수 있어요." showLogin />
      </div>
    );
  }

  let passport: MyPassport;
  try {
    passport = await getMyPassport(await getTemples());
  } catch (error) {
    // 서버 터미널에만 남깁니다. (서버 주소는 남기지 않음)
    console.error(
      "[passport] 패스포트를 불러오지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    const expired = error instanceof ApiError && error.status === 401;
    return (
      <div className={passportTitleFont.variable}>
        <PassportNotice
          message={
            expired
              ? "로그인이 끝났어요. 다시 로그인해 주세요."
              : "패스포트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
          }
          showLogin={expired}
        />
      </div>
    );
  }

  return (
    <div className={passportTitleFont.variable}>
      <PassportTemplate passport={passport} />
    </div>
  );
}
