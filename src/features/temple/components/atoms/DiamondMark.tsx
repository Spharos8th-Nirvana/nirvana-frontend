/** 소개글·대표 후기 위아래의 작은 마름모 장식 */
export default function DiamondMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={`size-3 text-primary/50 ${className}`}>
      <path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" />
    </svg>
  );
}
