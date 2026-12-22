import { parseNakathTime } from '@/data/nakath-time';
import { fromSriLankaTime } from '@/utils/sri-lanka-time';

describe('a timed nakath', () => {
  const hearth = parseNakathTime('2027-04-14T15:29');

  it('happens at its Sri Lanka time, wherever the phone is', () => {
    expect(hearth.isTimed).toBe(true);
    expect(hearth.moment()).toEqual(fromSriLankaTime('2027-04-14', '15:29'));
  });

  it('shows the same moment on the phone clock', () => {
    const { date, clockTime } = hearth.phoneClock();
    const [hours, minutes] = clockTime!.split(':').map(Number);
    const onPhone = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
    expect(onPhone).toEqual(hearth.moment());
  });

  it('keeps its Sri Lanka date and clock for sharing', () => {
    expect(hearth.sriLankaClock()).toEqual({ date: new Date(2027, 3, 14), clockTime: '15:29' });
  });

  it('starts its Sri Lanka day at Sri Lanka midnight', () => {
    expect(hearth.sriLankaDayStart()).toEqual(fromSriLankaTime('2027-04-14'));
  });

  it('counts whole days to its date, on a phone in Sri Lanka', () => {
    expect(hearth.daysUntil(new Date(2027, 3, 13, 23, 0))).toBe(1);
    expect(hearth.daysUntil(new Date(2027, 3, 14, 16, 0))).toBe(0);
  });
});

describe('an all-day nakath', () => {
  const bath = parseNakathTime('2027-04-13');

  it('keeps its date and has no clock time', () => {
    expect(bath.isTimed).toBe(false);
    expect(bath.phoneClock()).toEqual({ date: new Date(2027, 3, 13) });
    expect(bath.sriLankaClock()).toEqual({ date: new Date(2027, 3, 13) });
  });

  it('starts at midnight on the phone', () => {
    expect(bath.moment()).toEqual(new Date(2027, 3, 13));
  });
});

describe('nakath order', () => {
  it('follows the Sri Lanka timeline, all-day before timed on the same date', () => {
    const times = ['2027-04-14T09:05', '2027-04-14', '2027-04-13T23:59', '2027-04-14T05:00'].map(
      parseNakathTime,
    );
    const sorted = [...times].sort((first, second) => first.compare(second));
    expect(sorted.map((time) => time.sriLankaClock())).toEqual([
      { date: new Date(2027, 3, 13), clockTime: '23:59' },
      { date: new Date(2027, 3, 14) },
      { date: new Date(2027, 3, 14), clockTime: '05:00' },
      { date: new Date(2027, 3, 14), clockTime: '09:05' },
    ]);
  });
});
