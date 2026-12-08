import Image from "next/image";

// 자주 묻는 질문 머리말 옆의 말풍선 + 고양이 장식. 장식이라 스크린 리더에서는 숨김.
// faq-cat.gif는 848px 캔버스 가운데에 고양이가 작게 있어서, 크게 그린 뒤 고양이 상자만 80px 안에 보이도록 잘라 씀.
export default function FaqSpeechBubble() {
  return (
    <div aria-hidden="true" className="flex shrink-0 items-start gap-2.5">
      <div className="relative rounded-[999px] border border-border/70 bg-surface px-5 py-3.5 text-[13px] leading-5 font-medium text-ink">
        궁금한 게
        <br />
        있었나요?
        {/* 꼬리: 바깥 두 변에만 선을 그어 말풍선 테두리와 이어지게 */}
        <span className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rotate-45 border-t border-r border-border/70 bg-surface" />
      </div>

      <div className="relative overflow-hidden" style={{ width: 80, height: 80 }}>
        <Image
          src="/images/community/faq-cat.gif"
          alt=""
          width={316}
          height={316}
          unoptimized
          className="absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
          style={{ width: 316, height: 316 }}
        />
      </div>
    </div>
  );
}
