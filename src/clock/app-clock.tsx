import { router, useGlobalSearchParams } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { isValidIsoDate, parseIsoDate } from '@/utils/calendar';

export const ClockOffsetContext = createContext(0);

// Development builds only, for store screenshots and for testing Avurudu before April.
export function getPreviewOffset(nowParam: unknown, currentOffset: number): number {
  if (!__DEV__ || typeof nowParam !== 'string') return currentOffset;
  if (nowParam === 'off') return 0;
  const preview = (
    isValidIsoDate(nowParam) ? parseIsoDate(nowParam) : new Date(nowParam)
  ).getTime();
  return Number.isNaN(preview) ? currentOffset : preview - Date.now();
}

export function AppClockProvider({ children }: { children: ReactNode }) {
  const { now } = useGlobalSearchParams();
  const [preview, setPreview] = useState(() => ({ now, offset: getPreviewOffset(now, 0) }));
  if (preview.now !== now) {
    setPreview({ now, offset: getPreviewOffset(now, preview.offset) });
  }

  useEffect(() => {
    // The route would otherwise keep ?now= and apply it again whenever the user returns to it.
    if (now !== undefined) router.setParams({ now: undefined });
  }, [now]);

  return (
    <ClockOffsetContext.Provider value={preview.offset}>{children}</ClockOffsetContext.Provider>
  );
}

export function previewedNow(offset: number): Date {
  return new Date(Date.now() + offset);
}

export function useClockOffset(): number {
  return useContext(ClockOffsetContext);
}
