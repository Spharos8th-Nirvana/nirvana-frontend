import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowIcon,
  ExternalIcon,
  PhoneIcon,
  PinIcon,
} from "@/features/temple/components/atoms/TempleIcons";
import { PRESSABLE, SECTION_TITLE } from "@/features/temple/utils/temple-detail-style";

type TempleVisitProps = {
  templeName: string;
  address: string;
  phone: string;
  /** 시설 안내 (자유 글) */
  facilities: string;
  /** 시설 안내 사진 */
  facilityImages: string[];
};

/**
 * 오시는 길(#visit): 주소·전화 + 지도 링크, 오른쪽 머무는 곳, 아래 사찰 찾기로 돌아가기.
 * - 찾아오는 길(교통 안내)은 API에 칸이 없어 보여 주지 않습니다. (생기면 주소·전화 아래에 한 줄 추가)
 * - 흰 배경으로 위 후기 구역과 나눕니다.
 * - 맨 아래 "다른 사찰도…"는 위 구분선과 구역 끝 사이 가운데에 오도록 위아래 여백을 같게 둡니다.
 */
export default function TempleVisit({
  templeName,
  address,
  phone,
  facilities,
  facilityImages,
}: TempleVisitProps) {
  const hasStay = facilities.length > 0 || facilityImages.length > 0;

  return (
    <section
      id="visit"
      aria-labelledby="visit-title"
      className="scroll-mt-16 bg-white px-4 pt-20 pb-20 md:px-8 md:pt-24 md:pb-24"
    >
      <div
        className={`mx-auto grid max-w-6xl gap-12 md:gap-16 ${hasStay ? "md:grid-cols-[1fr_1.2fr]" : ""}`}
      >
        <div>
          <h2 id="visit-title" className={SECTION_TITLE}>
            오시는 길
          </h2>
          <dl className="mt-8 flex flex-col gap-5">
            <VisitRow icon={<PinIcon />} label="주소" value={address} />
            <VisitRow icon={<PhoneIcon />} label="전화" value={phone} />
          </dl>
          <a
            href={`https://map.naver.com/p/search/${encodeURIComponent(templeName)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-primary/30 px-5 text-sm font-medium text-primary hover:border-primary ${PRESSABLE}`}
          >
            네이버 지도에서 보기
            <ExternalIcon />
            <span className="sr-only">(새 창)</span>
          </a>
        </div>

        {hasStay ? (
          <div>
            <h3 className="text-base font-semibold text-ink">머무는 곳</h3>
            {facilities ? (
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted">
                {facilities}
              </p>
            ) : null}
            {facilityImages.length > 0 ? (
              <ul className="mt-4 grid grid-cols-3 gap-3">
                {facilityImages.map((src, index) => (
                  <li
                    key={src}
                    className="relative aspect-square overflow-hidden rounded-xl bg-subtle"
                  >
                    <Image
                      src={src}
                      alt={`${templeName} 시설 사진 ${index + 1}`}
                      fill
                      sizes="(min-width: 768px) 14vw, 30vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mx-auto mt-20 flex max-w-6xl flex-col items-center gap-5 border-t border-primary/15 pt-20 text-center md:mt-24 md:pt-24">
        <p className="font-section-title text-xl text-primary md:text-2xl">
          다른 사찰도 천천히 둘러보세요
        </p>
        <Link
          href="/temples"
          className={`inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-action hover:bg-primary/90 ${PRESSABLE}`}
        >
          사찰 찾기로 돌아가기
          <ArrowIcon direction="right" />
        </Link>
      </div>
    </section>
  );
}

function VisitRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-primary">
        {icon}
      </span>
      <div>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className={`mt-0.5 text-base ${value ? "text-ink" : "text-muted"}`}>
          {value || "사찰에서 곧 알려드려요"}
        </dd>
      </div>
    </div>
  );
}
