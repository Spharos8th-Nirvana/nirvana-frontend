import { useId } from "react";

type PassportPaperTextureProps = {
  /** 고운 알갱이(그레인)를 한 겹 더 얹습니다. 홈 패스포트 카드처럼 작은 종이에 씁니다. */
  grain?: boolean;
};

/** 한지 섬유 결. 종이 칸(relative) 안에 깔아 씁니다. 지도 종이·노트·홈 패스포트 카드가 같은 결을 씁니다. */
export default function PassportPaperTexture({ grain = false }: PassportPaperTextureProps) {
  const id = useId().replace(/:/g, "");
  const fiberFilterId = `passport-fiber-${id}`;
  const grainFilterId = `passport-grain-${id}`;

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <filter id={fiberFilterId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.1" numOctaves={3} seed={6} />
          <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 1.6 -1.12" />
        </filter>
        {grain && (
          <filter id={grainFilterId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
            <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0.9 -0.32" />
          </filter>
        )}
      </defs>
      <rect width="100%" height="100%" filter={`url(#${fiberFilterId})`} opacity="0.5" />
      {grain && (
        <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} opacity="0.35" />
      )}
    </svg>
  );
}
