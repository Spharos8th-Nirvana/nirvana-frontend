/** 커뮤니티 좋아요·댓글 아이콘. 글자와 함께 쓰므로 화면 낭독기에서는 읽지 않습니다. */

type IconProps = {
  /** 아이콘 한 변 크기(px) */
  size?: number;
  className?: string;
};

/** 하트. filled면 채운 하트(내가 누른 좋아요) */
export function HeartIcon({
  size = 20,
  filled = false,
  className,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}

/** 글 줄이 그려진 네모 말풍선 (댓글) */
export function CommentIcon({ size = 20, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M7 8h10M7 12h6" />
    </svg>
  );
}
