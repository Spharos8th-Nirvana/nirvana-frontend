import { Fragment, type CSSProperties } from "react";
import styles from "./ScrollGlyphs.module.css";

/**
 * 스크롤 위치에 맞춰 글자가 하나씩 밀려 들어오는 제목 텍스트.
 * scene: 고정된 장면 안에서 쓸 때 켜요. 자기 위치 대신 가장 가까운 --glyph-scene 타임라인(장면 전체 스크롤)을 따라가요.
 */
export function ScrollGlyphs({ text, scene = false }: { text: string; scene?: boolean }) {
  let order = 0;

  return (
    <span className={styles.root} data-scene={scene || undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {wordIndex > 0 && " "}
            <span className={styles.word}>
              {Array.from(word, (glyph, glyphIndex) => (
                <span
                  key={glyphIndex}
                  className={styles.mask}
                  style={{ "--order": order++ } as CSSProperties}
                >
                  <span className={styles.glyph}>{glyph}</span>
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
