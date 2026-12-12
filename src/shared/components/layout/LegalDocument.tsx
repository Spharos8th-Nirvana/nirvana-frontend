type LegalDocumentProps = {
  title: string;
  /** 약관 원문. 빈 줄로 문단을 나누고, 문단 첫 줄이 "제1조", "1. ", "부칙"이면 소제목으로 보여 줍니다. */
  text: string;
};

/** 문단 첫 줄이 소제목인지 */
const HEADING_PATTERN = /^(제\d+조|\d+\.\s|부칙)/;

/** 이용약관·개인정보처리방침처럼 긴 글 한 편을 보여 주는 화면 */
export default function LegalDocument({ title, text }: LegalDocumentProps) {
  const blocks = text.split(/\n{2,}/);

  return (
    <main className="min-h-screen bg-background">
      <article className="mx-auto max-w-3xl px-5 py-14 md:px-10 md:py-20">
        <h1 className="text-3xl font-section-title font-normal text-primary">{title}</h1>

        <div className="mt-10 space-y-7 rounded-default border border-border bg-surface p-6 md:p-10">
          {blocks.map((block, index) => {
            const [firstLine, ...restLines] = block.split("\n");

            if (!HEADING_PATTERN.test(firstLine)) {
              return (
                <p key={index} className="text-sm leading-7 whitespace-pre-line text-muted">
                  {block}
                </p>
              );
            }

            return (
              <section key={index}>
                <h2 className="text-base font-bold text-ink">{firstLine}</h2>
                {restLines.length > 0 && (
                  <p className="mt-2 text-sm leading-7 whitespace-pre-line text-muted">
                    {restLines.join("\n")}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </article>
    </main>
  );
}
