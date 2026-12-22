import { parseIsoDate } from '@/utils/calendar';

// Sri Lanka has used UTC+5:30 without daylight saving since 2006; the app's data starts in 2026.
const SRI_LANKA_OFFSET_MINUTES = 5 * 60 + 30;
const ONE_MINUTE = 60_000;

export function fromSriLankaTime(isoDate: string, clockTime = '00:00'): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  const [hours, minutes] = clockTime.split(':').map(Number);
  return new Date(
    Date.UTC(year, month - 1, day, hours, minutes) - SRI_LANKA_OFFSET_MINUTES * ONE_MINUTE,
  );
}

export function toSriLankaClock(moment: Date): { isoDate: string; clockTime: string } {
  const wallClock = new Date(
    moment.getTime() + SRI_LANKA_OFFSET_MINUTES * ONE_MINUTE,
  ).toISOString();
  return { isoDate: wallClock.slice(0, 10), clockTime: wallClock.slice(11, 16) };
}

export function getSriLankaDate(moment: Date): Date {
  return parseIsoDate(toSriLankaClock(moment).isoDate);
}

export function getSriLankaClockOffsetMs(moment = new Date()): number {
  return (SRI_LANKA_OFFSET_MINUTES + moment.getTimezoneOffset()) * ONE_MINUTE;
}
