"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { CloseIcon, ExpandIcon } from "@/features/temple/components/atoms/TempleIcons";

/*
 * 후기 속 사진: 누르면 화면 가득 커지고, 위나 아래로 끌어서 닫습니다.
 * - 끄는 동안 사진은 손가락을 그대로 따라오고, 멀어질수록 뒤 배경이 옅어집니다.
 * - 충분히 끌었거나(120px) 빠르게 튕기면 그 속도 그대로 화면 밖으로 나가며 닫힙니다. 덜 끌었으면 제자리로 돌아옵니다.
 * - 닫기 버튼, Esc, 배경 누르기로도 닫힙니다. (<dialog>라 키보드 초점이 사진 보기 안에 머뭅니다)
 */

const DISMISS_DISTANCE = 120; // px
const DISMISS_VELOCITY = 600; // px/s

export default function ZoomablePhoto({ src, alt }: { src: string; alt: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const y = useMotionValue(0);
  // 끈 거리만큼 배경이 옅어지고 사진이 살짝 작아집니다.
  const backdrop = useTransform(
    y,
    (value) => `rgba(12, 22, 16, ${0.94 - Math.min(Math.abs(value) / 500, 0.6)})`,
  );
  const scale = useTransform(y, (value) => 1 - Math.min(Math.abs(value) / 2500, 0.08));

  const openViewer = () => {
    y.set(0);
    setOpen(true);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden"; // 뒤 페이지가 같이 스크롤되지 않게
  };

  const closeViewer = () => dialogRef.current?.close();

  const handleDialogClose = () => {
    setOpen(false);
    document.documentElement.style.overflow = "";
  };

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    const far = Math.abs(info.offset.y) > DISMISS_DISTANCE;
    const fast = Math.abs(info.velocity.y) > DISMISS_VELOCITY;
    if (far || fast) {
      if (reduceMotion) return closeViewer();
      const direction = Math.sign(info.offset.y || info.velocity.y) || 1;
      void animate(y, direction * window.innerHeight, {
        type: "spring",
        velocity: info.velocity.y,
        bounce: 0,
        duration: 0.3,
      }).then(closeViewer);
      return;
    }
    // 덜 끌었으면 놓은 속도를 이어받아 제자리로
    void animate(y, 0, { type: "spring", velocity: info.velocity.y, bounce: 0.15, duration: 0.35 });
  };

  return (
    <>
      <button
        type="button"
        onClick={openViewer}
        aria-label={`${alt} 크게 보기`}
        className="group relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-xl bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="(min-width: 768px) 720px, 100vw"
          className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.02]"
        />
        <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-white/85 text-primary backdrop-blur-sm">
          <ExpandIcon />
        </span>
      </button>

      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        aria-label={`${alt} 사진 보기`}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      >
        {open ? (
          <motion.div
            className="relative flex h-full w-full items-center justify-center"
            style={{ backgroundColor: backdrop }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={
              reduceMotion ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] }
            }
            onClick={(event) => {
              if (event.target === event.currentTarget) closeViewer(); // 사진 밖(배경)을 누르면 닫기
            }}
          >
            <motion.div
              drag="y"
              dragMomentum={false}
              onDragEnd={handleDragEnd}
              style={{ y, scale, touchAction: "none" }}
              className="relative h-[78dvh] w-[calc(100%-2rem)] max-w-5xl cursor-grab active:cursor-grabbing"
            >
              <Image
                src={src}
                alt={alt}
                fill
                draggable={false}
                sizes="100vw"
                className="pointer-events-none object-contain select-none"
              />
            </motion.div>

            <button
              type="button"
              onClick={closeViewer}
              aria-label="사진 닫기"
              className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-150 ease-out hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <CloseIcon />
            </button>
            <p className="pointer-events-none absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-sm text-white/70">
              위나 아래로 끌어서 닫기
            </p>
          </motion.div>
        ) : null}
      </dialog>
    </>
  );
}
