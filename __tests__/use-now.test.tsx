import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ClockOffsetContext } from '@/clock/app-clock';
import { useNow } from '@/clock/use-now';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 17, 12, 0) });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useNow', () => {
  it('starts a new preview at the exact previewed moment', async () => {
    let offset = 0;
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ClockOffsetContext.Provider value={offset}>{children}</ClockOffsetContext.Provider>
    );
    const { result, rerender } = await renderHook(() => useNow(), { wrapper });

    await act(async () => jest.advanceTimersByTime(30_000));
    offset = new Date(2027, 3, 14, 19, 0).getTime() - Date.now();
    await rerender({});

    expect(result.current).toEqual(new Date(2027, 3, 14, 19, 0));
  });
});
