import { getPreviewOffset } from '@/clock/app-clock';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 17, 12, 0) });
});

afterEach(() => {
  jest.useRealTimers();
});

const previewed = (offset: number) => new Date(Date.now() + offset);

describe('getPreviewOffset', () => {
  it('reads a date-only preview as the start of that day on the phone', () => {
    const clock = previewed(getPreviewOffset('2027-05-18', 0));

    expect([clock.getFullYear(), clock.getMonth(), clock.getDate(), clock.getHours()]).toEqual([
      2027, 4, 18, 0,
    ]);
  });

  it('reads a preview time as the phone’s local time', () => {
    const clock = previewed(getPreviewOffset('2027-04-14T19:00', 0));

    expect([clock.getDate(), clock.getHours(), clock.getMinutes()]).toEqual([14, 19, 0]);
  });

  it('keeps the current preview when a link has no valid date', () => {
    expect(getPreviewOffset(undefined, 5_000)).toBe(5_000);
    expect(getPreviewOffset('soon', 5_000)).toBe(5_000);
  });

  it('goes back to the real clock with ?now=off', () => {
    expect(getPreviewOffset('off', 5_000)).toBe(0);
  });
});
