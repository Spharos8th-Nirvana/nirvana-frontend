/**
 * 에디터 HTML에서 태그를 걷어 낸 글자만 남깁니다. 빈 에디터("<p></p>")는 빈 문자열이 됩니다.
 * 문단·목록이 끝나는 곳은 띄어 써서 미리보기에서 글자가 붙지 않게 합니다.
 */
export function getPlainText(html: string): string {
  return (
    html
      .replace(/<\/(p|li|h3|blockquote)>|<br\s*\/?>/g, " ")
      .replace(/<[^>]*>/g, "")
      // 에디터는 & < > " 같은 글자를 &amp; &lt; 처럼 바꿔 저장하므로 원래 글자로 되돌립니다. (&amp;는 맨 마지막에)
      .replace(/&nbsp;/g, " ")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim()
  );
}
