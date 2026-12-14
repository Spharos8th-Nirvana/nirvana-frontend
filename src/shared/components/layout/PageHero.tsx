import PageHeroBackground from "./PageHeroBackground";

type PageHeroProps = {
  title: string;
  description: string;
  image: string;
  editorialTypography?: boolean;
};

export default function PageHero({
  title,
  description,
  image,
  editorialTypography = true,
}: PageHeroProps) {
  const titleFont = editorialTypography ? "font-section-title font-normal" : "font-bold";
  const descriptionFont = editorialTypography ? "font-section-description" : "";

  return (
    <section
      data-page-hero
      className="relative flex min-h-[400px] items-center justify-center overflow-hidden px-4"
    >
      {/* 배경 사진: 스크롤하면 글자보다 천천히 움직임 (시차 스크롤) */}
      <PageHeroBackground image={image} />

      {/* 배경 이미지 어둡게 처리 */}
      <div className="absolute inset-0 bg-black/40" />

      {/* 제목과 설명 */}
      <div className="relative z-10 text-center text-white">
        <h1 className={`text-3xl md:text-[40px] ${titleFont}`}>{title}</h1>

        <p
          className={`mx-auto mt-5 max-w-xl text-xs leading-6 text-white/90 sm:text-sm md:mt-6 md:text-base ${descriptionFont}`}
        >
          {description}
        </p>
      </div>
    </section>
  );
}
