"use client";

import Link from "next/link";
import { useState } from "react";
import RichTextEditor from "@/shared/components/editor/RichTextEditor";
import { getPlainText } from "@/shared/utils/html-text";

const categories = ["절밥 세끼", "마음 수행 중", "절로 가는 길", "속세 수다방"];
type SaveStatus = "DRAFT" | "PUBLISHED";

export default function CommunityWriteTemplate() {
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [preview, setPreview] = useState(false);
  const [savedStatus, setSavedStatus] = useState<SaveStatus | null>(null);
  const [error, setError] = useState("");

  function save(status: SaveStatus) {
    setError("");
    if (!category) return setError("분류를 선택해 주세요.");
    if (!title.trim()) return setError("제목을 입력해 주세요.");
    if (!getPlainText(content)) return setError("내용을 입력해 주세요.");
    setSavedStatus(status);
  }

  return (
    <section className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-primary">COMMUNITY</p>
          <h2 className="mt-3 text-3xl font-bold text-ink">이야기 쓰기</h2>
          <p className="mt-3 text-sm leading-6 text-muted">일상의 경험과 마음을 편하게 나눠주세요.</p>
        </div>
        <Link href="/community" className="shrink-0 text-sm text-muted hover:text-primary">목록으로</Link>
      </div>

      {savedStatus ? (
        <div className="rounded-3xl border border-border/70 bg-white px-6 py-20 text-center">
          <div aria-hidden="true" className="mx-auto flex size-16 items-center justify-center rounded-full bg-action text-2xl text-primary">✓</div>
          <h3 className="mt-6 text-2xl font-bold text-ink">{savedStatus === "DRAFT" ? "임시저장 화면" : "등록 완료 화면"}</h3>
          <p className="mt-3 text-sm text-muted">화면 미리보기입니다. 실제 게시글은 저장되지 않았어요.</p>
          <button type="button" onClick={() => setSavedStatus(null)} className="mt-8 min-h-11 rounded-full bg-primary px-6 text-sm font-semibold text-white">글쓰기로 돌아가기</button>
        </div>
      ) : (
        <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-[0_12px_40px_rgba(25,45,34,0.04)] sm:p-10">
          <p className="mb-8 rounded-2xl bg-subtle px-5 py-4 text-sm text-ink">화면 미리보기입니다. 저장과 등록은 서버 연결 후 이용할 수 있어요.</p>
          {preview && (
            <div className="min-h-[440px]">
              <p className="text-xs font-semibold text-primary">미리보기</p>
              <span className="mt-8 inline-block rounded-full bg-action px-3 py-1 text-xs font-medium text-primary">{category || "분류 미선택"}</span>
              <h3 className="mt-4 break-words text-2xl font-bold text-ink">{title || "제목을 입력해 주세요"}</h3>
              <div className="mt-7 whitespace-pre-wrap break-words border-t border-border pt-8 text-sm leading-8 text-ink">{getPlainText(content) || "내용을 입력해 주세요"}</div>
            </div>
          )}
          <div className={`space-y-8 ${preview ? "hidden" : ""}`}>
            <div>
              <label htmlFor="post-category" className="block text-sm font-semibold text-ink">분류 <span className="text-primary">*</span></label>
              <select id="post-category" required value={category} onChange={(event) => setCategory(event.target.value)} className="mt-3 h-12 w-full rounded-xl border border-border bg-white px-4 text-sm text-ink outline-none focus:border-primary sm:max-w-xs">
                <option value="">분류를 선택해 주세요</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="post-title" className="block text-sm font-semibold text-ink">제목 <span className="text-primary">*</span></label>
              <input id="post-title" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="제목을 입력해 주세요" className="mt-3 h-12 w-full rounded-xl border border-border px-4 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-primary" />
              <p className="mt-2 text-right text-xs text-muted">{title.length} / 200</p>
            </div>
            <div>
              <span id="post-content-label" className="block text-sm font-semibold text-ink">내용 <span className="text-primary">*</span></span>
              <div className="mt-3"><RichTextEditor id="post-content" labelId="post-content-label" onChange={setContent} /></div>
              <p className="mt-2 text-xs text-muted">서로를 존중하는 마음으로 이야기를 나눠주세요.</p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-xs text-muted">{error ? <span role="alert" className="text-error">{error}</span> : "이 화면에서는 실제 글이 저장되지 않습니다."}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setPreview(!preview)} className="min-h-11 rounded-full border border-border px-5 text-sm font-semibold text-ink hover:bg-subtle">{preview ? "수정하기" : "미리보기"}</button>
              <button type="button" onClick={() => save("DRAFT")} className="min-h-11 rounded-full border border-primary px-5 text-sm font-semibold text-primary hover:bg-subtle">임시저장 화면 보기</button>
              <button type="button" onClick={() => save("PUBLISHED")} className="min-h-11 rounded-full bg-primary px-6 text-sm font-semibold text-white">등록 화면 보기</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
