/** HTML 에디터의 내용을 미리보기용 일반 글자로 바꿉니다. */
export function getPlainText(html: string): string {
  return html
    .replace(/<\/(p|li|h3|blockquote)>|<br\s*\/?>/g, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
