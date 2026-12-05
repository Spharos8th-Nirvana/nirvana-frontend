"use client";

/**
 * 사용자 화면에서 데이터를 불러오지 못했을 때 보여 주는 안내.
 * 오류 내용은 화면에 보여 주지 않습니다.
 */
export default function UserError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-background px-5 py-24 text-center">
      <h1 className="text-2xl font-section-title font-normal text-primary">
        정보를 불러오지 못했어요.
      </h1>
      <p className="mt-3 text-sm text-muted">잠시 후 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-md bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
      >
        다시 시도
      </button>
    </main>
  );
}
