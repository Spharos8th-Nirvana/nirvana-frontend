"use client";

import { useEffect, useState } from "react";

type TempleImageSliderProps = {
  templeName: string;
  /** 대표 사진 먼저, 그다음 소개 사진 */
  images: string[];
};

export default function TempleImageSlider({ templeName, images }: TempleImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const hasMany = images.length > 1;

  useEffect(() => {
    if (isPaused || images.length < 2) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isPaused, images.length]);

  // 등록된 사진이 없으면 칸을 숨깁니다
  if (images.length === 0) return null;

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  return (
    <section
      className="relative mt-10 h-[280px] overflow-hidden rounded-2xl md:h-[450px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={`${templeName} 대표 사진`}
    >
      {images.map((image, index) => (
        <div
          key={`${image}-${index}`}
          role="img"
          aria-label={`${templeName} 사진 ${index + 1}`}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
            currentIndex === index ? "opacity-100" : "opacity-0"
          }`}
          style={{ backgroundImage: `url("${image}")` }}
        />
      ))}

      {hasMany && (
        <>
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="이전 사진"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-4 py-2 text-white transition hover:bg-black/60"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="다음 사진"
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-4 py-2 text-white transition hover:bg-black/60"
          >
            ›
          </button>

          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`${index + 1}번 사진 보기`}
                className={`h-2 rounded-full transition-all ${
                  currentIndex === index ? "w-6 bg-white" : "w-2 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
