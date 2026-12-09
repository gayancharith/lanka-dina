import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { getSeasonalEffect } from '@/seasonal/seasonal-theme';
import type { SeasonalEffect } from '@/seasonal/theme-rules';
import { useSettings } from '@/settings/settings-context';

export type SeasonalDisplay = { effect: SeasonalEffect; moving: boolean };

const hasStillVersion: Record<SeasonalEffect, boolean> = {
  snow: false,
  blossoms: false,
  'lotus-petals': false,
  lanterns: true,
  'sun-rays': true,
  torches: true,
  crescent: true,
  'oil-lamps': true,
  bunting: true,
  'full-moon': true,
};

export function useSeasonalEffect(date: Date): SeasonalDisplay | null {
  const { seasonalEffects } = useSettings();
  const reduceMotion = useReduceMotion();
  const effect = seasonalEffects ? getSeasonalEffect(date) : null;

  if (!effect) return null;
  if (!reduceMotion) return { effect, moving: true };
  return hasStillVersion[effect] ? { effect, moving: false } : null;
}
