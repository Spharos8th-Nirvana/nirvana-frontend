"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteReviewAction } from "@/actions/review";

type DeleteReviewButtonProps = {
  postUuid: string;
  /** 확인 창에 보여 줄 후기 제목 */
  title: string;
  className?: string;
  /** 지운 뒤 이동할 주소. 없으면 그 자리에 머뭅니다. (후기 관리 목록은 다시 그려져 빠짐) */
  redirectTo?: string;
};

/**
 * 후기 삭제 버튼: 확인 창 → 삭제 요청.
 * 지우면 Server Action이 후기 관리 화면을 다시 그려 목록에서 빠집니다.
 * 후기 상세처럼 지운 뒤 머물 수 없는 화면은 redirectTo로 이동할 곳을 넘깁니다.
 * 내 후기인지는 Server Action과 백엔드가 다시 확인합니다.
 */
export default function DeleteReviewButton({
  postUuid,
  title,
  className,
  redirectTo,
}: DeleteReviewButtonProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const openDialog = () => {
    setErrorMessage(undefined);
    dialogRef.current?.showModal();
  };

  const handleConfirm = async () => {
    setIsDeleting(true);
    setErrorMessage(undefined);
    try {
      const result = await deleteReviewAction(postUuid);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      dialogRef.current?.close();
      if (redirectTo) router.replace(redirectTo);
    } catch {
      // 서버에 닿지 못한 경우 (네트워크 끊김 등)
      setErrorMessage("후기를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={openDialog} aria-haspopup="dialog" className={className}>
        삭제
      </button>

      {/* 브라우저 기본 대화상자: 포커스 가두기와 Esc 닫기를 브라우저가 처리합니다. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-review-title-${postUuid}`}
        aria-describedby={`delete-review-desc-${postUuid}`}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-default bg-surface p-6 text-left text-ink shadow-xl backdrop:bg-black/40"
      >
        <h2 id={`delete-review-title-${postUuid}`} className="text-lg font-bold">
          후기를 삭제할까요?
        </h2>
        <p className="mt-2 line-clamp-2 text-sm font-semibold break-keep text-ink-control">
          {title}
        </p>
        <p id={`delete-review-desc-${postUuid}`} className="mt-3 text-sm text-muted">
          삭제한 후기는 되돌릴 수 없고, 이 예약으로 후기를 다시 쓸 수 없어요.
        </p>

        {errorMessage && (
          <p role="alert" className="mt-3 text-sm text-error">
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-11 rounded-full border border-border px-5 text-sm font-bold text-ink transition-colors hover:bg-subtle"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={isDeleting}
            className="h-11 rounded-full bg-error px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isDeleting ? "삭제 중…" : "삭제"}
          </button>
        </div>
      </dialog>
    </>
  );
}
