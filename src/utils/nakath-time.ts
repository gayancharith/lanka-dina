import { getDaysBetween, parseIsoDate } from '@/utils/calendar';
import { fromSriLankaTime, toSriLankaClock } from '@/utils/sri-lanka-time';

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

export function getNakathDate(sriLankaDateTime: string): string {
  return sriLankaDateTime.split('T')[0];
}

export function getNakathMoment(sriLankaDateTime: string): Date {
  const [isoDate, sriLankaClockTime] = sriLankaDateTime.split('T');
  return sriLankaClockTime ? fromSriLankaTime(isoDate, sriLankaClockTime) : parseIsoDate(isoDate);
}

export function toSriLankaWallClock(sriLankaDateTime: string): { date: Date; clockTime?: string } {
  const [isoDate, clockTime] = sriLankaDateTime.split('T');
  return { date: parseIsoDate(isoDate), clockTime };
}

export function toPhoneClock(sriLankaDateTime: string): { date: Date; clockTime?: string } {
  if (!sriLankaDateTime.includes('T')) return { date: parseIsoDate(sriLankaDateTime) };
  const moment = getNakathMoment(sriLankaDateTime);
  const hours = String(moment.getHours()).padStart(2, '0');
  const minutes = String(moment.getMinutes()).padStart(2, '0');
  return {
    date: new Date(moment.getFullYear(), moment.getMonth(), moment.getDate()),
    clockTime: `${hours}:${minutes}`,
  };
}

export function getDaysUntil(today: Date, sriLankaDateTime: string): number {
  return getDaysBetween(today, toPhoneClock(sriLankaDateTime).date);
}
