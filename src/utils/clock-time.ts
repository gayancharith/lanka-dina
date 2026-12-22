import { toSriLankaClock } from '@/utils/sri-lanka-time';

const MINUTES_PER_HOUR = 60;
export function toMinutes(clockTime: string): number {
  const [hours, minutes] = clockTime.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

export function isWithinRange(now: Date, start: string, end: string): boolean {
  const minutesNow = toMinutes(toSriLankaClock(now).clockTime);
  return minutesNow >= toMinutes(start) && minutesNow < toMinutes(end);
}

export function formatClockTime(clockTime: string, locale: string): string {
  const [hours, minutes] = clockTime.split(':').map(Number);
  // Today's date, because past dates can carry an old UTC offset (Sri Lanka was +6:00 until 2006).
  const time = new Date();
  time.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(time);
}
