import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { SparklesIcon } from "../atoms/SparklesIcon";
import { CalmJourneyEntrances } from "./CalmJourneySoundEntrance";
import styles from "./CalmJourney.module.css";

const captionFont = localFont({
  src: "../../../passport/assets/fonts/ChosunCentennial.woff2",
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-passport-title",
});

const imageDirectory = "/images/home/calm-journey";
const artworkSizes = "(max-width: 880px) 45vw, 384px";

export function CalmJourneyExperiences({
  firstSceneThreshold = 0.55,
  compactIntro = false,
}: {
  firstSceneThreshold?: number;
  compactIntro?: boolean;
}) {
  return (
    <section
      aria-labelledby="calm-journey-title"
      data-band
      className={`${styles.scrollTrack} ${styles.experience} ${captionFont.variable}${compactIntro ? ` ${styles.compactIntro}` : ""}`}
    >
      <div className={styles.heading}>
        <h2
          id="calm-journey-title"
          className="font-section-title text-3xl font-normal leading-relaxed text-primary sm:text-4xl"
        >
          페이지를 내리며, <span className={styles.experienceTitleEnd}>고요를 만나보세요</span>
        </h2>
        <p className={styles.intro}>사찰에서 만나는 쉼의 순간들이 하나씩 펼쳐집니다</p>
      </div>

      <CalmJourneyEntrances firstSceneThreshold={firstSceneThreshold}>
        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.teaArtwork}>
              <Image
                src={`${imageDirectory}/tea.png`}
                alt="도자기 잔에 담긴 녹차"
                fill
                sizes="(max-width: 600px) 52vw, (max-width: 880px) 45vw, 384px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={styles.experienceCaption}>차 한 모금, 천천히</figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.soundArtwork}>
              <Image
                src={`${imageDirectory}/moktak.png`}
                alt="나무 목탁과 채"
                fill
                sizes="(max-width: 880px) 29vw, 246px"
                className={styles.artwork}
              />
            </div>
            <div className={styles.soundArtwork}>
              <Image
                src={`${imageDirectory}/singing-bowl.png`}
                alt="청동 싱잉볼과 채"
                fill
                sizes="(max-width: 880px) 25vw, 215px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={styles.experienceCaption}>
            두-둥! 울림이
            <br />
            잦아들 때까지
          </figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <Image
              src={`${imageDirectory}/temple-food.png`}
              alt="밥과 반찬을 담은 사찰 음식 한 상"
              fill
              sizes={artworkSizes}
              className={styles.artwork}
            />
          </div>
          <figcaption className={`${styles.experienceCaption} ${styles.foodExperienceCaption}`}>
            감사한 한&nbsp;끼,
            <br />
            마음이 놓이는 시간
          </figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.dogArtwork}>
              <Image
                src={`${imageDirectory}/dog.png`}
                alt="편안히 엎드린 강아지"
                fill
                sizes="(max-width: 600px) 38vw, (max-width: 880px) 32vw, 269px"
                className={styles.artwork}
              />
            </div>
            <div className={styles.catArtwork}>
              <Image
                src={`${imageDirectory}/cat.png`}
                alt="강아지 곁에서 잠든 고양이"
                fill
                sizes="(max-width: 600px) 26vw, (max-width: 880px) 21vw, 181px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={`${styles.experienceCaption} ${styles.petsCaption}`}>
            서로의
            <br />
            온기에 기대어
          </figcaption>
        </figure>
      </CalmJourneyEntrances>

      <div className={styles.experienceAction}>
        <div className={styles.paintButton}>
          <Link href="/programs" className={styles.paintLink}>
            <SparklesIcon />
            나에게 맞는 사찰 체험 찾기
            <svg
              aria-hidden="true"
              className={styles.arrow}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
