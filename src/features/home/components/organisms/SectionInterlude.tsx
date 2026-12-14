import { useTranslations } from "next-intl";
import styles from "./SectionInterlude.module.css";

/**
 * 홈 섹션 사이에 넣는 그레인 띠 (시안).
 * 한지 톤 종이 질감 바탕 위에 한 줄 글귀를 둡니다.
 */
export function GrainInterlude({ compactCopy = false }: { compactCopy?: boolean }) {
  const t = useTranslations("Home.interlude");

  return (
    <section
      aria-label={t("label")}
      data-band
      className={`${styles.grain} px-4 py-10 sm:px-6 sm:py-12 md:px-10 lg:py-20`}
    >
      <figure className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p
          className={`text-[10px] font-semibold text-sage-07 ${compactCopy ? "tracking-[0.22em]" : "tracking-[0.3em] sm:text-xs"}`}
        >
          A PAUSE
        </p>
        <blockquote
          className={`${compactCopy ? "mt-3" : "mt-6"} font-section-title text-[1.75rem] leading-relaxed break-keep text-primary sm:text-3xl md:text-4xl`}
        >
          {/* 모바일에선 쉼표 뒤에서 두 줄로 끊어 '것들'만 홀로 떨어지지 않게 합니다 */}
          <span className="block sm:inline">{t("line1")}</span>{" "}
          <span className="block sm:inline">{t("line2")}</span>
        </blockquote>
        <figcaption
          className={`${compactCopy ? "mt-2" : "mt-4"} font-section-description text-xs leading-6 text-balance break-keep text-ink-nav sm:text-sm`}
        >
          {t("caption")}
        </figcaption>
      </figure>
    </section>
  );
}
