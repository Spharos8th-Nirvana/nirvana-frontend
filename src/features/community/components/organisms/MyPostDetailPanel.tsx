"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getMyPostContentAction } from "@/actions/my-post";
import DeletePostButton from "@/features/community/components/molecules/DeletePostButton";
import type { MyPost, MyPostContentResult } from "@/features/community/types/my-post";
import { canOpenInCommunity, getPostBadges, getPostDate } from "@/features/community/utils/my-post";
import { formatViewCount } from "@/features/community/utils/format-view-count";
import { buttonClassName } from "@/shared/components/ui/Button";

type MyPostDetailPanelProps = {
  post: MyPost;
  onClose: () => void;
};

/** 수정·삭제 버튼 (로그인·작성자 확인은 수정 화면과 Server Action에서 다시 함) */
const editButtonClassName = buttonClassName({ variant: "outline", size: "sm" });
const deleteButtonClassName = buttonClassName({ variant: "outline-danger", size: "sm" });

/**
 * 내가 쓴 글 미리보기 패널. 예약 상세 패널과 같은 방식으로
 * 오른쪽에서 밀려 나오고, 닫기·패널 밖·Esc를 누르면 다시 밀려 들어간 뒤 사라집니다.
 * 목록에 본문이 없어서 열릴 때 본문을 서버에서 불러옵니다. (서버에서 정리(sanitize)한 HTML)
 */
export default function MyPostDetailPanel({ post, onClose }: MyPostDetailPanelProps) {
  const router = useRouter();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  // null이면 불러오는 중입니다.
  const [contentResult, setContentResult] = useState<MyPostContentResult | null>(null);

  useEffect(() => {
    // 응답이 오기 전에 패널이 닫히면 결과를 버립니다.
    let ignore = false;

    getMyPostContentAction(post.postUuid)
      .then((result) => {
        if (!ignore) setContentResult(result);
      })
      .catch(() => {
        if (!ignore) {
          setContentResult({
            ok: false,
            message: "글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [post.postUuid]);

  const requestClose = useCallback(() => {
    // 움직임 줄이기 설정을 켠 사용자는 애니메이션이 없으므로 바로 닫습니다.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setIsClosing(true);
  }, [onClose]);

  useEffect(() => {
    // 패널이 열리면 닫기 버튼으로 포커스를 옮겨 키보드 사용자가 바로 닫을 수 있게 합니다.
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [requestClose]);

  const badges = getPostBadges(post);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* 패널 밖(어두운 배경)을 누르면 닫힙니다. */}
      <button
        type="button"
        aria-label="글 미리보기 닫기"
        tabIndex={-1}
        onClick={requestClose}
        className={`absolute inset-0 cursor-default bg-black/40 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-detail-title"
        onTransitionEnd={(event) => {
          if (isClosing && event.target === event.currentTarget) {
            onClose();
          }
        }}
        className={`relative flex h-full w-full max-w-[480px] flex-col bg-surface shadow-xl transition-transform duration-300 ease-out starting:translate-x-full motion-reduce:transition-none ${
          isClosing ? "translate-x-full" : "translate-x-0"
        }`}
      >
        {/* 제목부터 본문까지 이 칸 안에서 함께 스크롤합니다. 아래 버튼은 항상 보입니다. */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <header className="border-b border-border px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full bg-subtle px-2.5 py-0.5 font-medium text-ink-control"
                  >
                    {badge}
                  </span>
                ))}
                {post.categoryName && <span>{post.categoryName}</span>}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={requestClose}
                className={buttonClassName({
                  variant: "ghost",
                  size: "sm",
                  className: "-mt-1 shrink-0 whitespace-nowrap",
                })}
              >
                닫기
              </button>
            </div>
            <h2
              id="post-detail-title"
              className="mt-2 text-lg font-bold break-keep wrap-anywhere text-ink"
            >
              {post.title}
            </h2>
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
              <span>{getPostDate(post)}</span>
              <span>조회 {formatViewCount(post.viewCount)}</span>
              <span>좋아요 {post.likeCount.toLocaleString("ko-KR")}</span>
              <span>댓글 {post.commentCount.toLocaleString("ko-KR")}</span>
            </p>
          </header>

          {contentResult === null ? (
            <p role="status" className="px-6 py-6 text-sm text-muted">
              글을 불러오는 중이에요…
            </p>
          ) : contentResult.ok ? (
            <div
              className="px-6 py-6 text-sm leading-7 wrap-anywhere text-ink [&_a]:text-primary [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-sage-03 [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-default [&_li]:ml-5 [&_li]:list-disc [&_p]:mb-3"
              dangerouslySetInnerHTML={{ __html: contentResult.content }}
            />
          ) : (
            <p role="alert" className="px-6 py-6 text-sm text-error">
              {contentResult.message}
            </p>
          )}
        </div>

        {/* 아래 고정: 커뮤니티에서 보기(공개 글만) + 수정·삭제 */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4">
          {canOpenInCommunity(post) ? (
            <Link
              href={`/community/${post.postUuid}`}
              className="text-sm font-medium text-primary underline underline-offset-4"
            >
              커뮤니티에서 보기
            </Link>
          ) : (
            <p className="text-xs text-muted">
              {post.status === "DRAFT"
                ? "아직 공개하지 않은 글이에요."
                : "다른 사람에게 보이지 않는 글이에요."}
            </p>
          )}
          <div className="flex gap-2">
            <Link href={`/community/${post.postUuid}/edit`} className={editButtonClassName}>
              수정
            </Link>
            <DeletePostButton
              postUuid={post.postUuid}
              className={deleteButtonClassName}
              onDeleted={() => {
                onClose();
                router.refresh();
              }}
            />
          </div>
        </footer>
      </section>
    </div>
  );
}
