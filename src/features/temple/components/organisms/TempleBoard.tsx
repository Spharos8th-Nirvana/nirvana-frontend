"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import ZoomablePhoto from "@/features/temple/components/molecules/ZoomablePhoto";
import type { BoardContentResult, TempleBoardItem } from "@/features/temple/types/temple-detail";
import { EASE_OUT, FOCUS_RING } from "@/features/temple/utils/temple-detail-style";
import { ChevronDownIcon } from "@/shared/components/ui/Icons";

/*
 * 후기(나중에 공지도) 목록.
 * - 데스크톱(1024px 이상): 왼쪽 목록(한 페이지 5개 + 번호 이동) / 오른쪽 고른 글. 다른 페이지로 이동하지 않습니다.
 *   지금 페이지는 주소에 ?reviewPage=2 처럼 남겨 새로고침·공유해도 그대로 열립니다.
 * - 모바일: 눌러서 펼치는 목록 5개 + "더 보기"로 5개씩 늘립니다.
 * - 목록 API에는 본문이 없어서, 글을 고르거나 펼칠 때 그 글의 본문만 서버에서 불러옵니다. (한 번 불러온 글은 다시 부르지 않음)
 * 고르거나 넘기는 일은 자주 하는 동작이라 따로 움직임을 넣지 않았습니다.
 */

type ContentState = BoardContentResult | { ok: "loading" };

type TempleBoardProps = {
  items: TempleBoardItem[];
  /** 주소에 남길 이름 (예: reviewPage) */
  pageParam: string;
  /** 처음 열 페이지 (서버가 주소에서 읽어 넘김, 1부터) */
  initialPage: number;
  /** 서버에서 미리 불러온 본문 (처음 보이는 글) */
  initialContents: Record<string, BoardContentResult>;
  /** 글 하나의 본문 불러오기 (Server Action) */
  loadContent: (id: string) => Promise<BoardContentResult>;
  /** "후기" · "공지" */
  label: string;
  /** 사진 작은 그림을 목록에 보여 줄지 (후기) */
  showThumb?: boolean;
  /** 오른쪽 글 상자 바탕 (구역 바탕과 구분되게) */
  panelClassName?: string;
  pageSize?: number;
};

export default function TempleBoard({
  items,
  pageParam,
  initialPage,
  initialContents,
  loadContent,
  label,
  showThumb = false,
  panelClassName = "bg-white",
  pageSize = 5,
}: TempleBoardProps) {
  const panelId = useId();
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const [page, setPage] = useState(() =>
    Number.isInteger(initialPage) && initialPage >= 1 && initialPage <= pageCount ? initialPage : 1,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileCount, setMobileCount] = useState(pageSize);
  const [contents, setContents] = useState<Record<string, ContentState>>(initialContents);
  // 불러오는 중인 글 (같은 글을 두 번 부르지 않도록)
  // (서버에서 미리 불러오다 실패한 글은 다시 고르면 다시 불러옵니다)
  const requested = useRef(
    new Set(Object.keys(initialContents).filter((id) => initialContents[id].ok)),
  );

  const ensureContent = async (id: string) => {
    if (requested.current.has(id)) return;
    requested.current.add(id);
    setContents((current) => ({ ...current, [id]: { ok: "loading" } }));
    let result: BoardContentResult;
    try {
      result = await loadContent(id);
    } catch {
      result = { ok: false, message: "서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
    }
    // 실패한 글은 다시 고르면 한 번 더 불러올 수 있게 합니다.
    if (!result.ok) requested.current.delete(id);
    setContents((current) => ({ ...current, [id]: result }));
  };

  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);
  // 고른 글이 지금 페이지에 없으면(페이지를 넘겼으면) 그 페이지의 첫 글을 보여 줍니다.
  const selected = pageItems.find((item) => item.id === selectedId) ?? pageItems[0];

  const selectItem = (id: string) => {
    setSelectedId(id);
    void ensureContent(id);
  };

  // 화면은 바로 바꾸고, 주소에는 번호만 남깁니다 (페이지 새로 불러오기·스크롤 이동 없음).
  const goToPage = (next: number) => {
    setPage(next);
    const url = new URL(window.location.href);
    if (next === 1) url.searchParams.delete(pageParam);
    else url.searchParams.set(pageParam, String(next));
    window.history.replaceState(window.history.state, "", url);
    const first = items[(next - 1) * pageSize];
    if (first) void ensureContent(first.id);
  };

  return (
    <>
      {/* 데스크톱: 왼쪽 목록 / 오른쪽 글 */}
      <div className="hidden gap-10 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-14">
        <div>
          <ul className="border-t border-primary/15">
            {pageItems.map((item) => {
              const active = item.id === selected?.id;
              return (
                <li key={item.id} className="border-b border-primary/15">
                  <button
                    type="button"
                    aria-controls={panelId}
                    aria-current={active ? "true" : undefined}
                    onClick={() => selectItem(item.id)}
                    className={`-mx-3 my-1 flex w-[calc(100%+1.5rem)] items-center gap-4 rounded-xl px-3 py-3.5 text-left transition-colors duration-150 ease-out ${FOCUS_RING} ${
                      active ? "bg-primary/[0.06]" : "hover:bg-primary/[0.03]"
                    }`}
                  >
                    {showThumb ? (
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-subtle">
                        {item.thumb ? (
                          <Image
                            src={item.thumb}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : null}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-base font-semibold ${active ? "text-primary" : "text-ink"}`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted">{item.meta}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${active ? "bg-primary" : "bg-transparent"}`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          {pageCount > 1 ? (
            <Pagination label={label} page={page} pageCount={pageCount} onChange={goToPage} />
          ) : null}
        </div>

        {/* 오른쪽 글: 높이는 왼쪽 목록(번호 포함)과 같게. 글이 더 길면 상자 안에서 스크롤합니다. */}
        <div className="relative min-h-[24rem]">
          {selected ? (
            <article
              key={selected.id}
              id={panelId}
              aria-live="polite"
              aria-label={selected.title}
              tabIndex={0}
              className={`absolute inset-0 overflow-y-auto overscroll-contain rounded-2xl p-8 [scrollbar-color:rgb(25_45_34/0.25)_transparent] [scrollbar-width:thin] xl:p-10 ${FOCUS_RING} ${panelClassName}`}
            >
              <h3 className="text-lg leading-snug font-semibold text-ink">{selected.title}</h3>
              <p className="mt-2 text-sm text-muted">{selected.meta}</p>
              <ContentBody item={selected} state={contents[selected.id]} />
            </article>
          ) : null}
        </div>
      </div>

      {/* 모바일: 펼치는 목록 + 더 보기 */}
      <div className="lg:hidden">
        <ul className="border-t border-primary/15">
          {items.slice(0, mobileCount).map((item) => (
            <li key={item.id} className="border-b border-primary/15">
              <details
                className="group"
                onToggle={(event) => {
                  if (event.currentTarget.open) void ensureContent(item.id);
                }}
              >
                <summary
                  className={`flex cursor-pointer list-none items-start justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden ${FOCUS_RING}`}
                >
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-ink">{item.title}</span>
                    <span className="mt-1 block text-sm text-muted">{item.meta}</span>
                  </span>
                  <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none">
                    <ChevronDownIcon size={16} strokeWidth={1.75} />
                  </span>
                </summary>
                <div className="pb-8">
                  <ContentBody item={item} state={contents[item.id]} />
                </div>
              </details>
            </li>
          ))}
        </ul>
        {mobileCount < items.length ? (
          <button
            type="button"
            onClick={() => setMobileCount((count) => count + pageSize)}
            className={`mt-6 flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-full border border-primary/25 text-sm font-medium text-primary transition-transform duration-150 ${EASE_OUT} active:scale-[0.97] motion-reduce:transition-none ${FOCUS_RING}`}
          >
            {label} 더 보기
            <span className="text-muted">
              ({Math.min(mobileCount, items.length)} / {items.length})
            </span>
          </button>
        ) : null}
      </div>
    </>
  );
}

/** 글 본문: 불러오는 중 / 실패 안내(따로 보기 링크) / 문단·사진 */
function ContentBody({ item, state }: { item: TempleBoardItem; state: ContentState | undefined }) {
  if (!state || state.ok === "loading") {
    return <p className="mt-6 text-sm text-muted">글을 불러오고 있어요…</p>;
  }
  if (!state.ok) {
    return (
      <p className="mt-6 text-sm text-muted">
        {state.message}{" "}
        <Link href={item.href} className="font-medium text-primary underline underline-offset-4">
          따로 보기
        </Link>
      </p>
    );
  }
  if (state.blocks.length === 0) {
    return <p className="mt-6 text-sm text-muted">내용이 없어요.</p>;
  }
  return (
    <div className="mt-6 flex flex-col gap-4 text-base leading-relaxed whitespace-pre-line text-ink/85">
      {state.blocks.map((block, index) =>
        block.kind === "text" ? (
          <p key={index}>{block.text}</p>
        ) : (
          <ZoomablePhoto key={index} src={block.src} alt={block.alt || "첨부 사진"} />
        ),
      )}
    </div>
  );
}

/** 1 2 3 … 10 처럼 보여 줄 번호 목록 (현재 페이지 앞뒤 1개 + 처음·끝) */
function pageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const numbers = new Set(
    [1, pageCount, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pageCount),
  );
  const sorted = [...numbers].sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push("gap");
    result.push(n);
  });
  return result;
}

function Pagination({
  label,
  page,
  pageCount,
  onChange,
}: {
  label: string;
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  const base = `flex size-11 items-center justify-center rounded-full text-sm transition-colors duration-150 ease-out ${FOCUS_RING}`;
  return (
    <nav aria-label={`${label} 페이지`} className="mt-6 flex items-center justify-center gap-1">
      <button
        type="button"
        aria-label="이전 페이지"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={`${base} text-primary hover:bg-primary/[0.06] disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <ChevronDownIcon size={16} strokeWidth={1.75} className="rotate-90" />
      </button>
      {pageNumbers(page, pageCount).map((n, index) =>
        n === "gap" ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="w-6 text-center text-sm text-muted"
          >
            ⋯
          </span>
        ) : (
          <button
            key={n}
            type="button"
            aria-label={`${n}페이지`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
            className={`${base} ${n === page ? "bg-primary font-semibold text-action" : "text-ink hover:bg-primary/[0.06]"}`}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="다음 페이지"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className={`${base} text-primary hover:bg-primary/[0.06] disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <ChevronDownIcon size={16} strokeWidth={1.75} className="-rotate-90" />
      </button>
    </nav>
  );
}
