import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toIsoDate } from '@/utils/calendar';

function shiftedNow(offsetMs: number): Date {
  return new Date(Date.now() + offsetMs);
}

export function useToday(offsetMs = 0): Date {
  const [today, setToday] = useState(() => shiftedNow(offsetMs));

  useEffect(() => {
    function refreshIfDayChanged() {
      setToday((current) => {
        const now = shiftedNow(offsetMs);
        return toIsoDate(now) === toIsoDate(current) ? current : now;
      });
    }

    const nextMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const midnightTimer = setTimeout(
      refreshIfDayChanged,
      nextMidnight.getTime() - shiftedNow(offsetMs).getTime(),
    );
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshIfDayChanged();
    });

    return () => {
      clearTimeout(midnightTimer);
      appStateSubscription.remove();
    };
  }, [today, offsetMs]);

  return today;
}
