import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("Home.calm");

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
          {t("titleStart")} <span className={styles.experienceTitleEnd}>{t("titleEnd")}</span>
        </h2>
        <p className={styles.intro}>{t("intro")}</p>
      </div>

      <CalmJourneyEntrances firstSceneThreshold={firstSceneThreshold}>
        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.teaArtwork}>
              <Image
                src={`${imageDirectory}/tea.png`}
                alt={t("teaAlt")}
                fill
                sizes="(max-width: 600px) 52vw, (max-width: 880px) 45vw, 384px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={styles.experienceCaption}>{t("teaCaption")}</figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.soundArtwork}>
              <Image
                src={`${imageDirectory}/moktak.png`}
                alt={t("moktakAlt")}
                fill
                sizes="(max-width: 880px) 29vw, 246px"
                className={styles.artwork}
              />
            </div>
            <div className={styles.soundArtwork}>
              <Image
                src={`${imageDirectory}/singing-bowl.png`}
                alt={t("bowlAlt")}
                fill
                sizes="(max-width: 880px) 25vw, 215px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={styles.experienceCaption}>
            {t("soundLine1")}
            <br />
            {t("soundLine2")}
          </figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <Image
              src={`${imageDirectory}/temple-food.png`}
              alt={t("mealAlt")}
              fill
              sizes={artworkSizes}
              className={styles.artwork}
            />
          </div>
          <figcaption className={`${styles.experienceCaption} ${styles.foodExperienceCaption}`}>
            {t("mealLine1")}
            <br />
            {t("mealLine2")}
          </figcaption>
        </figure>

        <figure className={styles.experienceMoment}>
          <div className={styles.experienceArtwork}>
            <div className={styles.dogArtwork}>
              <Image
                src={`${imageDirectory}/dog.png`}
                alt={t("dogAlt")}
                fill
                sizes="(max-width: 600px) 38vw, (max-width: 880px) 32vw, 269px"
                className={styles.artwork}
              />
            </div>
            <div className={styles.catArtwork}>
              <Image
                src={`${imageDirectory}/cat.png`}
                alt={t("catAlt")}
                fill
                sizes="(max-width: 600px) 26vw, (max-width: 880px) 21vw, 181px"
                className={styles.artwork}
              />
            </div>
          </div>
          <figcaption className={`${styles.experienceCaption} ${styles.petsCaption}`}>
            {t("warmthLine1")}
            <br />
            {t("warmthLine2")}
          </figcaption>
        </figure>
      </CalmJourneyEntrances>

      <div className={styles.experienceAction}>
        <div className={styles.paintButton}>
          <Link href="/programs" className={styles.paintLink}>
            <SparklesIcon />
            {t("cta")}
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
