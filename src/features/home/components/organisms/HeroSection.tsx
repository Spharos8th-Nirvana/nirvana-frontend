import Image from "next/image";
import styles from "./HeroSection.module.css";

const heroImages = [
  { src: "/images/home/hero/sujongsa.png", position: "50% 63%" },
  { src: "/images/home/hero/autumn-temple.jpg", position: "56% 72%" },
  { src: "/images/home/hero/temple-hall.jpg", position: "57% 48%" },
  { src: "/images/home/hero/temple-stay.webp", position: "59% 65%" },
  { src: "/images/home/hero/temple-scene.avif", position: "50% 50%" },
];

export function HeroSection() {
  return (
    <section
      data-page-hero
      aria-labelledby="home-hero-title"
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-primary px-5 py-24 sm:px-6"
    >
      <input
        id="pause-home-hero"
        type="checkbox"
        className="peer sr-only motion-reduce:hidden"
      />
      <div aria-hidden="true" className={`absolute inset-0 ${styles.slides}`}>
        {heroImages.map(({ src, position }, index) => (
          <div key={src} className={styles.slide}>
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority={index === 0 ? "high" : "low"}
              className="object-cover"
              style={{ objectPosition: position }}
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 bg-black/35" />

      <div className={`relative max-w-3xl text-center ${styles.heroCopy}`}>
        <p className={`${styles.eyebrow} font-normal tracking-[0.25em] text-[#E7B84B] sm:tracking-[0.3em]`}>
          TEMPLE EXPERIENCE
        </p>
        <h1 id="home-hero-title" className={`${styles.title} mt-5 font-section-title font-normal leading-snug text-white md:mt-6`}>
          고요한 사찰에서의 하루
        </h1>
        <p className="mx-auto mt-5 max-w-xl font-section-description text-xs leading-6 text-white/90 sm:text-sm md:mt-6 md:text-base">
          바쁜 일상에서 벗어나 나를 만나는 특별한 시간을 경험해 보세요.
        </p>
      </div>

      <label
        htmlFor="pause-home-hero"
        className="absolute bottom-5 left-5 cursor-pointer rounded-full bg-black/55 px-4 py-2 text-sm text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white motion-reduce:hidden"
      >
        <span className="sr-only">배경 이미지 전환 일시정지</span>
        <span aria-hidden="true" className={styles.pauseText}>일시정지</span>
        <span aria-hidden="true" className={styles.resumeText}>재생</span>
      </label>

      <div
        className="pointer-events-none absolute right-3 bottom-5 flex min-w-11 flex-col items-center gap-3 px-3 py-2 text-white drop-shadow-md sm:right-6 sm:bottom-7"
      >
        <span aria-hidden="true" className={styles.scrollLine} />
        <span className={styles.scrollText} lang="en">SCROLL TO REST</span>
      </div>
    </section>
  );
}
