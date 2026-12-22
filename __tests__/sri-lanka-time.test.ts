import {
  fromSriLankaTime,
  getSriLankaClockOffsetMs,
  getSriLankaDate,
  toSriLankaClock,
} from '@/utils/sri-lanka-time';
import { toIsoDate } from '@/utils/calendar';

describe('Sri Lanka time', () => {
  it('reads a Sri Lanka clock time as the same moment on any phone', () => {
    expect(fromSriLankaTime('2027-04-14', '15:29').toISOString()).toBe('2027-04-14T09:59:00.000Z');
  });

  it('shows any moment on the Sri Lanka clock and calendar', () => {
    const lateEveningInUtc = new Date('2026-12-21T20:00:00Z');
    expect(toSriLankaClock(lateEveningInUtc)).toEqual({
      isoDate: '2026-12-22',
      clockTime: '01:30',
    });
    expect(toIsoDate(getSriLankaDate(lateEveningInUtc))).toBe('2026-12-22');
  });

  it('shifts the phone clock to the Sri Lanka wall clock', () => {
    const moment = new Date('2026-12-21T20:00:00Z');
    const shifted = new Date(moment.getTime() + getSriLankaClockOffsetMs(moment));
    expect([shifted.getDate(), shifted.getHours(), shifted.getMinutes()]).toEqual([22, 1, 30]);
  });
});
