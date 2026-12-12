"use client";

import { Particles, ParticlesEffect } from "@animate-ui/react/primitives/effects/particles";
import { HeartIcon } from "@/features/community/components/atoms/CommunityIcons";

type LikeHeartProps = {
  /** 하트 한 변 크기(px) */
  size?: number;
  liked: boolean;
  /** 좋아요를 켤 때마다 1씩 늘어나는 수. 늘어날 때 효과를 다시 보여 줍니다. */
  burst: number;
};

/**
 * 좋아요 하트. 좋아요를 켜면 하트가 살짝 커졌다 돌아오고, 가운데서 작은 점이 퍼집니다. (찜 하트와 같은 효과)
 * 끌 때는 효과 없이 빈 하트로 바뀝니다. 동작 줄이기 설정이면 효과를 생략합니다.
 */
export default function LikeHeart({ size = 20, liked, burst }: LikeHeartProps) {
  const dotSize = size >= 20 ? 4 : 3;

  return (
    <span className="relative inline-flex">
      <span
        key={burst}
        className={`inline-flex ${
          burst > 0
            ? "animate-[like-pop_300ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
            : ""
        }`}
      >
        <HeartIcon size={size} filled={liked} />
      </span>
      {burst > 0 && (
        <Particles
          asChild
          animate
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <span aria-hidden="true">
            <ParticlesEffect
              key={burst}
              side="top"
              sideOffset={-size / 2}
              radius={Math.round(size * 1.3)}
              style={{
                backgroundColor: "currentcolor",
                borderRadius: "50%",
                width: dotSize,
                height: dotSize,
              }}
            />
          </span>
        </Particles>
      )}
    </span>
  );
}
