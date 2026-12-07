import { useState } from 'react';

function getOffset(nowParam: unknown): number {
  if (!__DEV__ || typeof nowParam !== 'string') return 0;
  const fakeNow = new Date(nowParam).getTime();
  return Number.isNaN(fakeNow) ? 0 : fakeNow - Date.now();
}

// Development builds only: lankadina://nakath?now=2027-04-14T18:00 lets testers hear Avurudu
// read-aloud before April.
export function useDevClockOffset(nowParam: unknown): number {
  const [clock, setClock] = useState(() => ({
    nowParam,
    offset: getOffset(nowParam),
  }));
  if (clock.nowParam !== nowParam) {
    setClock({ nowParam, offset: getOffset(nowParam) });
  }
  return clock.nowParam === nowParam ? clock.offset : getOffset(nowParam);
}
