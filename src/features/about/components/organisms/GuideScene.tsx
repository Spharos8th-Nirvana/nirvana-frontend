"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./GuideScene.module.css";

type Step = { title: string; body: string };

const steps: Step[] = [
  {
    title: "머물 곳을 찾아요",
    body: "가고 싶은 지역과 사찰을 둘러보고, 원하는 분위기의 장소를 골라요.",
  },
  {
    title: "보내고 싶은 하루를 골라요",
    body: "프로그램 상세에서 체험 일정, 참가비, 참가 조건을 살펴봐요.",
  },
  {
    title: "날짜를 정하고 예약해요",
    body: "신청 가능한 일정을 선택하고, 방문 전 집결 시간과 준비물을 확인해요.",
  },
];

const petalPath = "M32 6C41 17 42 34 32 48C22 34 23 17 32 6Z";
const petalAngles = [-42, 0, 42];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** 오른쪽 아래 모서리에서 퍼지는 원의 크기(0~1)를 요소에 적용해요. */
const circle = (element: HTMLElement, fill: number) => {
  element.style.clipPath = `circle(${(fill * 150).toFixed(3)}vmax at 100% 100%)`;
};

/** 단계가 바뀔 때 글자가 하나씩 올라오는 카드 제목 */
function StepTitle({ text }: { text: string }) {
  let order = 0;
  return (
    <h3 className={styles.cardTitle}>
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
    </h3>
  );
}

/**
 * 화면을 고정한 채 스크롤로 예약 3단계를 넘기는 장면.
 * 단계마다 오른쪽 아래에서 원이 퍼지며 배경색이 바뀌고, 큰 숫자가 굴러가며 카드가 교체돼요.
 */
export function GuideScene({ title, description }: { title: string; description: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const fills = element.querySelectorAll<HTMLElement>("[data-fill]");
    const exitFill = element.querySelector<HTMLElement>("[data-exit-fill]");
    let frame = 0;

    const update = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const distance = bounds.height - window.innerHeight;
      const progress = distance > 0 ? clamp(-bounds.top / distance) : 0;
      const position = progress * steps.length;

      // 부모 CSS 변수 대신 원 요소에 바로 넣어서 스크롤마다 스타일 재계산이 번지지 않게 해요.
      fills.forEach((fill, index) => {
        // 경계 직전부터 원이 퍼지기 시작해 경계를 조금 지나면 화면을 다 덮어요.
        circle(fill, clamp((position - index - 0.7) / 0.55));
      });
      // 마지막 단계 끝무렵 종이색이 퍼져 다음 연꽃 장면으로 이어져요.
      if (exitFill) circle(exitFill, clamp((position - 2.45) / 0.45));
      setActive(Math.min(steps.length - 1, Math.floor(position)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={styles.track} ref={track} data-step={active}>
      <div className={styles.screen}>
        {steps.slice(1).map((step) => (
          <span key={step.title} aria-hidden="true" className={styles.fill} data-fill />
        ))}

        <div className={styles.inner}>
          <div className={styles.heading}>
            <h2 id="guide-title">{title}</h2>
            <p>{description}</p>
          </div>

          <div className={styles.counter} aria-hidden="true">
            <span className={styles.zero}>0</span>
            <span className={styles.window}>
              {steps.map((step, index) => (
                <span
                  key={step.title}
                  className={styles.digit}
                  data-state={index < active ? "past" : index === active ? "active" : "next"}
                >
                  {index + 1}
                </span>
              ))}
            </span>
          </div>

          <ol className={styles.cards} aria-label="템플스테이 예약 순서" role="list">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className={styles.card}
                data-state={index < active ? "past" : index === active ? "active" : "next"}
              >
                <span className={styles.cardNumber}>STEP 0{index + 1}</span>
                <StepTitle text={step.title} />
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* 단계마다 꽃잎이 한 장씩 채워지는 연꽃 */}
        <svg className={styles.progress} viewBox="0 0 64 52" aria-hidden="true">
          {petalAngles.map((angle, index) => (
            <path
              key={angle}
              className={styles.petal}
              d={petalPath}
              transform={`rotate(${angle} 32 48)`}
              data-done={index <= active}
            />
          ))}
        </svg>

        <span aria-hidden="true" className={styles.exitFill} data-exit-fill />
      </div>
    </div>
  );
}
