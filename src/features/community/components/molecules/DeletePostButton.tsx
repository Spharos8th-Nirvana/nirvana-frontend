"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCommunityPostAction } from "@/actions/community-post";

type DeletePostButtonProps = {
  postUuid: string;
  /** 버튼 모양 (놓이는 곳마다 다름) */
  className?: string;
  /** 지운 뒤 할 일. 없으면 커뮤니티 목록으로 이동합니다. */
  onDeleted?: () => void;
};

/**
 * 글 삭제 버튼: 확인 창 → 삭제 요청.
 * 버튼은 작성자에게만 보이지만, 로그인과 작성자 확인은 Server Action과 백엔드가 다시 합니다.
 */
export default function DeletePostButton({
  postUuid,
  className,
  onDeleted,
}: DeletePostButtonProps) {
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
    const result = await deleteCommunityPostAction(postUuid);
    setIsDeleting(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      return;
    }
    dialogRef.current?.close();
    if (onDeleted) {
      onDeleted();
      return;
    }
    router.replace("/community");
  };

  return (
    <>
      <button type="button" onClick={openDialog} aria-haspopup="dialog" className={className}>
        삭제
      </button>

      {/* 브라우저 기본 대화상자: 포커스 가두기와 Esc 닫기를 브라우저가 처리합니다. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-post-title-${postUuid}`}
        aria-describedby={`delete-post-desc-${postUuid}`}
        // Esc가 바깥 패널(내가 쓴 글 미리보기)까지 닫지 않게 여기서 멈춥니다.
        onKeyDown={(event) => event.stopPropagation()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-default bg-surface p-6 text-left text-ink shadow-xl backdrop:bg-black/40"
      >
        <h2 id={`delete-post-title-${postUuid}`} className="text-lg font-bold">
          글을 삭제할까요?
        </h2>
        <p id={`delete-post-desc-${postUuid}`} className="mt-3 text-sm text-muted">
          삭제한 글은 다시 볼 수 없고, 되돌릴 수 없어요.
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
