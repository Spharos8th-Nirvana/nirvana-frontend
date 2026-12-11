type TempleFacilitiesProps = {
  templeName: string;
  /** 시설 안내 사진 (운영자가 '시설 안내' 칸에 올린 사진) */
  images: string[];
};

export default function TempleFacilities({ templeName, images }: TempleFacilitiesProps) {
  return (
    <section>
      <div className="mb-8">
        <h2 className="text-2xl font-section-title font-normal text-primary">시설 안내</h2>
        <p className="font-section-description mt-2 text-sm text-muted">
          사찰에서 이용할 수 있는 주요 시설을 소개합니다.
        </p>
      </div>

      {images.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <div
              key={`${image}-${index}`}
              role="img"
              aria-label={`${templeName} 시설 사진 ${index + 1}`}
              className="h-56 w-full overflow-hidden rounded-xl bg-subtle bg-cover bg-center shadow-sm"
              style={{ backgroundImage: `url("${image}")` }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border px-5 py-16 text-center">
          <p className="text-primary">등록된 시설 정보가 없습니다.</p>
        </div>
      )}
    </section>
  );
}
