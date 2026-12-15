const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
  roundingMode: "trunc",
});

/**
 * 커뮤니티 조회수 표기. 1,000 미만은 그대로, 그 이상은 "1.2K", "12.3K", "1.5M"처럼 줄여 보여 줍니다.
 * 소수점 아래는 버려서 실제보다 크게 보이지 않게 합니다. (1,999 → "1.9K")
 */
export function formatViewCount(count: number): string {
  if (count < 1000) return String(count);
  return compactFormatter.format(count);
}
