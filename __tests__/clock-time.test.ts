import { formatClockTime, isWithinRange, toMinutes } from '@/utils/clock-time';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

const sunday = (hour: number, minute = 0) =>
  fromSriLankaTime(
    '2026-11-08',
    `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  );

describe('toMinutes', () => {
  it('converts a clock time to minutes after midnight', () => {
    expect(toMinutes('00:00')).toBe(0);
    expect(toMinutes('16:30')).toBe(990);
  });
});

describe('isWithinRange', () => {
  it('includes the start minute and excludes the end minute, on the Sri Lanka clock', () => {
    expect(isWithinRange(sunday(16, 30), '16:30', '18:00')).toBe(true);
    expect(isWithinRange(sunday(17, 59), '16:30', '18:00')).toBe(true);
    expect(isWithinRange(sunday(18, 0), '16:30', '18:00')).toBe(false);
    expect(isWithinRange(sunday(16, 29), '16:30', '18:00')).toBe(false);
  });
});

describe('formatClockTime', () => {
  it('formats a 24-hour clock time for the locale', () => {
    expect(formatClockTime('15:00', 'en')).toBe('3:00 PM');
    expect(formatClockTime('09:05', 'en')).toBe('9:05 AM');
  });
});
