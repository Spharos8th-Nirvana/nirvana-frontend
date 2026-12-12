import DiamondMark from "@/features/temple/components/atoms/DiamondMark";
import TempleSceneGallery from "@/features/temple/components/molecules/TempleSceneGallery";

type TempleStoryProps = {
  templeName: string;
  /** 사찰 소개글. 비면 글 부분을 보여 주지 않음 */
  introduction: string;
  /** 소개 사진 (대표 사진 제외) */
  scenes: string[];
};

/** 사찰 이야기(#story): 마름모 장식 사이 가운데 소개글 → 풍경 사진 */
export default function TempleStory({ templeName, introduction, scenes }: TempleStoryProps) {
  return (
    <section
      id="story"
      aria-label="사찰 이야기"
      className="scroll-mt-20 px-4 py-20 md:px-8 md:py-28"
    >
      {introduction ? (
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <DiamondMark />
          <p className="mt-8 font-section-description text-base leading-8 whitespace-pre-line text-pretty text-ink md:text-lg md:leading-9">
            {introduction}
          </p>
          <DiamondMark className="mt-8" />
        </div>
      ) : null}

      <TempleSceneGallery
        scenes={scenes.map((src, index) => ({ src, alt: `${templeName} 풍경 사진 ${index + 1}` }))}
      />
    </section>
  );
}
