import { useEffect, useState } from 'react';

import { previewedNow, useClockOffset } from '@/clock/app-clock';

const ONE_MINUTE = 60_000;

export function useNow(): Date {
  const offset = useClockOffset();
  const [now, setNow] = useState(() => previewedNow(offset));
  const [nowOffset, setNowOffset] = useState(offset);
  if (nowOffset !== offset) {
    setNowOffset(offset);
    setNow(previewedNow(offset));
  }

  useEffect(() => {
    const timer = setInterval(() => setNow(previewedNow(offset)), ONE_MINUTE);
    return () => clearInterval(timer);
  }, [offset]);

  return now;
}
