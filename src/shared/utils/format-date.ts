/**
 * 기록 시각(UTC + Z, 예: "2026-11-30T05:40:00Z")을 한국 시간으로 바꿔 보여 주는 공통 날짜 표시 함수.
 * 팀 규칙(Frontend 컨벤션 6.16): 9시간을 직접 더하지 않고 Asia/Seoul 시간대로 바꿉니다.
 * 오프셋이 없는 문자열이나 날짜만 있는 값(입실일 같은 일정 시각)에는 쓰지 않습니다.
 */
const seoulDateTimeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function getSeoulParts(dateTime: string) {
  const parts = seoulDateTimeFormat.formatToParts(new Date(dateTime));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return {
    date: `${part("year")}.${part("month")}.${part("day")}`,
    time: `${part("hour")}:${part("minute")}`,
  };
}

/** "2026-11-30T05:40:00Z" → "2026.11.30" (한국 시간) */
export function formatDate(dateTime: string): string {
  return getSeoulParts(dateTime).date;
}

/** "2026-11-30T05:40:00Z" → "2026.11.30 14:40" (한국 시간) */
export function formatDateTime(dateTime: string): string {
  const { date, time } = getSeoulParts(dateTime);
  return `${date} ${time}`;
}
