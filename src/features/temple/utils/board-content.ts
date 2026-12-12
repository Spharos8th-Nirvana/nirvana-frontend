import type { ContentBlock } from "@/features/temple/types/temple-detail";

/*
 * 후기·공지 본문(HTML)을 문단과 사진으로 나눕니다.
 * HTML을 화면에 그대로 넣지 않고(dangerouslySetInnerHTML 없음) 글자와 사진 주소만 꺼내 씁니다.
 * 서버에서 sanitizeContentHtml로 정리한 HTML을 넘겨 주세요.
 */

/** 문단으로 볼 태그 (에디터가 만드는 문단·소제목·인용·목록 한 줄) */
const BLOCK_PATTERN = /<(p|h[1-6]|blockquote|li)\b[^>]*>([\s\S]*?)<\/\1>|<img\b([^>]*?)\/?>/gi;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
};

const decodeEntities = (value: string) =>
  value.replace(/&(amp|lt|gt|quot|nbsp|#39|#x27);/g, (entity) => ENTITIES[entity] ?? entity);

const stripTags = (value: string) =>
  decodeEntities(value.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();

const readAttr = (attrs: string, name: string) =>
  decodeEntities(attrs.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1] ?? "");

/**
 * 본문 HTML → 문단·사진 조각.
 * isAllowedImage: next/image로 불러올 수 있는 주소만 사진으로 남깁니다. (나머지 사진은 뺌)
 */
export function parseContent(
  html: string,
  isAllowedImage: (src: string) => boolean,
): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  for (const match of html.matchAll(BLOCK_PATTERN)) {
    if (match[2] !== undefined) {
      // 문단 안의 사진도 놓치지 않도록 사진을 먼저 꺼낸 뒤 글자를 남깁니다.
      for (const image of match[2].matchAll(/<img\b([^>]*?)\/?>/gi)) {
        const src = readAttr(image[1], "src");
        if (isAllowedImage(src))
          blocks.push({ kind: "image", src, alt: readAttr(image[1], "alt") });
      }
      const text = stripTags(match[2]);
      if (text) blocks.push({ kind: "text", text });
    } else if (match[3] !== undefined) {
      const src = readAttr(match[3], "src");
      if (isAllowedImage(src)) blocks.push({ kind: "image", src, alt: readAttr(match[3], "alt") });
    }
  }
  return blocks;
}
