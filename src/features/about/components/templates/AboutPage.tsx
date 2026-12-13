import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { ScrollGlyphs } from "../atoms/ScrollGlyphs";
import { ScrollWords } from "../atoms/ScrollWords";
import { primaryButtonClassName } from "@/shared/components/ui/Button";
import { GuideScene } from "../organisms/GuideScene";
import { LotusInteraction } from "../organisms/LotusInteraction";
import { TempleGallery } from "../organisms/TempleGallery";
import styles from "./AboutPage.module.css";

const openingLines = ["일상의 속도를", "잠시 늦추고,", "고요에 머물다."];
const glyphInterval = 16;
const wordPause = 6;
const linePause = 18;
const lineStarts = openingLines.reduce<number[]>(
  (starts, line, index) => {
    const words = line.split(" ");
    const duration = words.join("").length * glyphInterval + (words.length - 1) * wordPause;
    return [...starts, starts[index] + duration + linePause];
  },
  [0],
);

const glyphTotal = openingLines.join("").replace(/\s/g, "").length;

function OpeningTitle() {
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
  return (
    <main className={styles.page}>
      <section className={styles.heroStory} aria-labelledby="about-title">
        <div className={styles.hero}>
          <OpeningTitle />
          <div className={styles.heroFooter}>
            <p>
              너바나는 일상과 산사를 잇는
              <br />
              사찰 체험 프로그램 예약 플랫폼이에요.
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
              <ScrollGlyphs text="너바나에서는요" scene />
            </h2>
            <ScrollWords
              className={styles.prose}
              text={
                "잠시 쉬고 싶은 날,\n어디로 가서 어떻게 시간을 보내면 좋을지 막막할 수 있어요.\n너바나는 그런 날에 머물고 싶은 산사를 찾아볼 수 있는 곳이에요."
              }
              from={18}
              to={48}
            />
            <ScrollWords
              className={styles.prose}
              text="사찰의 풍경과 이야기를 둘러보고, 프로그램의 일정과 체험을 비교해 내게 맞는 하루를 예약할 수 있어요. 다녀온 뒤에는 커뮤니티에 경험을 나누고, 다른 사람의 이야기도 읽을 수 있어요."
              from={50}
              to={82}
            />
            <div className={styles.links}>
              <Link className={styles.textLink} href="/temples">
                사찰 둘러보기
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.guide} id="temple-stay" aria-labelledby="guide-title">
        <GuideScene
          title="템플스테이가 처음이라면"
          description="템플스테이는 사찰에 머물며 명상을 하거나, 차를 마시며 이야기를 나누거나, 산책하며 쉬어 보는 프로그램이에요. 체험과 자유 시간은 사찰과 프로그램마다 달라요."
        />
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
            <ScrollGlyphs text="어떤 하루를 보내고 싶나요?" scene />
          </h2>
          <div className={styles.links}>
            <Link className={primaryButtonClassName} href="/programs">
              사찰 프로그램 보기
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
