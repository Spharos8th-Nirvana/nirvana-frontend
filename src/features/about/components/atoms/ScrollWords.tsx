import { Fragment, type CSSProperties } from "react";
import styles from "./ScrollWords.module.css";

/**
 * 고정된 장면(--glyph-scene) 안에서 단어가 차례로 또렷해지는 문단.
 * from·to: 장면 스크롤 중 이 문단이 맡는 구간(%)
 * text 안의 줄바꿈(\n)은 그 자리에서 줄을 바꿔요.
 */
export function ScrollWords({
  text,
  from,
  to,
  className,
}: {
  text: string;
  from: number;
  to: number;
  className?: string;
}) {
  const lines = text.split("\n").map((line) => line.trim().split(" "));
  const step = (to - from) / lines.flat().length;
  let order = 0;

  return (
    <p className={className}>
      {lines.map((words, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {words.map((word, index) => (
            <span
              key={index}
              className={styles.word}
              style={{ "--word-start": `${from + order++ * step}%` } as CSSProperties}
            >
              {word}{" "}
            </span>
          ))}
        </Fragment>
      ))}
    </p>
  );
}
