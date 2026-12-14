import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { ScrollGlyphs } from "../atoms/ScrollGlyphs";
import { ScrollWords } from "../atoms/ScrollWords";
import { primaryButtonClassName } from "@/shared/components/ui/Button";
import { GuideScene } from "../organisms/GuideScene";
import { LotusInteraction } from "../organisms/LotusInteraction";
import { TempleGallery } from "../organisms/TempleGallery";
import styles from "./AboutPage.module.css";

const glyphInterval = 16;
const wordPause = 6;
const linePause = 18;

/** 첫 화면 제목 세 줄. 글자 수로 줄마다 시작 시각을 계산해서, 언어가 바뀌어도 한 글자씩 이어서 써집니다. */
function OpeningTitle({ openingLines }: { openingLines: string[] }) {
  const lineStarts = openingLines.reduce<number[]>(
    (starts, line, index) => {
      const words = line.split(" ");
      const duration = words.join("").length * glyphInterval + (words.length - 1) * wordPause;
      return [...starts, starts[index] + duration + linePause];
    },
    [0],
  );
  const glyphTotal = openingLines.join("").replace(/\s/g, "").length;
  let ink = 0;
  return (
    <h1 id="about-title" aria-label={openingLines.join(" ")}>
      {openingLines.map((line, lineIndex) => (
        <span key={line} className={styles.heroLine} aria-hidden="true">
          {Array.from(line.matchAll(/\S+/g), ({ 0: word, index }, wordIndex) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className={styles.heroWord}>
                {Array.from(word, (glyph, glyphIndex) => (
                  <span
                    key={glyphIndex}
                    className={styles.glyphMask}
                    style={
                      {
                        "--glyph-order": index + glyphIndex,
                        "--t0": `${(ink / glyphTotal) * 100}%`,
                        "--t1": `${(++ink / glyphTotal) * 100}%`,
                        "--glyph-delay": `${lineStarts[lineIndex] + (index - wordIndex + glyphIndex) * glyphInterval + wordIndex * wordPause}ms`,
                      } as CSSProperties
                    }
                  >
                    <span className={styles.glyphExit}>
                      <span className={styles.glyph}>{glyph}</span>
                    </span>
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}

export function AboutPage() {
  const t = useTranslations("About");

  return (
    <main className={styles.page}>
      <section className={styles.heroStory} aria-labelledby="about-title">
        <div className={styles.hero}>
          <OpeningTitle openingLines={[t("opening1"), t("opening2"), t("opening3")]} />
          <div className={styles.heroFooter}>
            <p>
              {t("heroLine1")}
              <br />
              {t("heroLine2")}
            </p>
          </div>
          <LotusInteraction className={styles.heroImage}>
            <Image
              src="/images/about/lotus-paper.jpg"
              alt=""
              fill
              loading="eager"
              sizes="(max-width: 760px) 95vw, 55vw"
            />
          </LotusInteraction>
        </div>
      </section>

      <section className={styles.introScene} id="nirvana" aria-labelledby="nirvana-title">
        <div className={styles.intro}>
          <TempleGallery className={styles.introImage} />
          <div className={styles.introCopy}>
            <h2 id="nirvana-title">
              <ScrollGlyphs text={t("introTitle")} scene />
            </h2>
            <ScrollWords className={styles.prose} text={t("introBody1")} from={18} to={48} />
            <ScrollWords className={styles.prose} text={t("introBody2")} from={50} to={82} />
            <div className={styles.links}>
              <Link className={styles.textLink} href="/temples">
                {t("templesLink")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.guide} id="temple-stay" aria-labelledby="guide-title">
        <GuideScene title={t("guideTitle")} description={t("guideDescription")} />
      </section>

      <section className={styles.closingScene} aria-labelledby="closing-title">
        <div className={styles.closing}>
          <div className={styles.closingImage}>
            <Image
              src="/images/about/lotus-flower.jpg"
              alt=""
              fill
              sizes="(max-width: 490px) 90vw, 440px"
            />
          </div>
          <h2 id="closing-title">
            <ScrollGlyphs text={t("closingTitle")} scene />
          </h2>
          <div className={styles.links}>
            <Link className={primaryButtonClassName} href="/programs">
              {t("programsLink")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
