import { renderHook } from '@testing-library/react-native';

import { useDevClockOffset } from '@/read-aloud/use-dev-clock-offset';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 17, 12, 0) });
});

afterEach(() => {
  jest.useRealTimers();
});

async function previewClock(nowParam: unknown): Promise<Date> {
  const { result } = await renderHook(() => useDevClockOffset(nowParam));
  return new Date(Date.now() + result.current);
}

describe('useDevClockOffset', () => {
  it('reads a date-only preview as the start of that day on the phone', async () => {
    const clock = await previewClock('2027-05-18');

    expect([clock.getFullYear(), clock.getMonth(), clock.getDate(), clock.getHours()]).toEqual([
      2027, 4, 18, 0,
    ]);
  });

  it('reads a preview time as the phone’s local time', async () => {
    const clock = await previewClock('2027-04-14T19:00');

    expect([clock.getDate(), clock.getHours(), clock.getMinutes()]).toEqual([14, 19, 0]);
  });

  it('keeps the real clock without a valid preview', async () => {
    expect(await previewClock(undefined)).toEqual(new Date(2026, 11, 17, 12, 0));
    expect(await previewClock('soon')).toEqual(new Date(2026, 11, 17, 12, 0));
  });
});
