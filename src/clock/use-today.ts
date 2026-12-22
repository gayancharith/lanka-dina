import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { previewedNow, useClockOffset } from '@/clock/app-clock';
import { toIsoDate } from '@/utils/calendar';

export function useToday(): Date {
  const offsetMs = useClockOffset();
  const [today, setToday] = useState(() => previewedNow(offsetMs));
  const [todayOffset, setTodayOffset] = useState(offsetMs);
  if (todayOffset !== offsetMs) {
    setTodayOffset(offsetMs);
    setToday(previewedNow(offsetMs));
  }

  useEffect(() => {
    function refreshIfDayChanged() {
      setToday((current) => {
        const now = previewedNow(offsetMs);
        return toIsoDate(now) === toIsoDate(current) ? current : now;
      });
    }

    const nextMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const midnightTimer = setTimeout(
      refreshIfDayChanged,
      nextMidnight.getTime() - previewedNow(offsetMs).getTime(),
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
